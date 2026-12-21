"""Orbit Remote: the editor and Home Assistant side of the Orbit Remote knob.

The knob is an ESPHome device. This integration keeps what is on it (its layout), a copy of its scenes and
whether it should stay awake, sends them to the knob when it asks (each time it connects) or when they change,
and adds the editor to the sidebar.
"""

from __future__ import annotations

import json
import logging
import re
from pathlib import Path
from typing import Any

from awesomeversion import AwesomeVersion
import voluptuous as vol

from homeassistant.components import frontend, panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import ATTR_DEVICE_ID
from homeassistant.core import Event, HomeAssistant, ServiceCall, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.storage import Store
from homeassistant.helpers.typing import ConfigType

from . import websocket
from .const import (
    FIRMWARE,
    ISSUE_FIRMWARE,
    ACTION_CLEAR_SCENE,
    ACTION_SET_ROOMS,
    ACTION_SET_SCENES,
    ACTION_SET_STAY_AWAKE,
    CARD_FILE,
    CARD_URL,
    CONF_NODE,
    DOMAIN,
    PANEL_URL,
    SCENE_EVENT,
    SIGNAL_UPDATED,
    VERSION,
)
from .rooms import build_rooms

_LOGGER = logging.getLogger(__name__)

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)
STORE_VERSION = 1

type OrbitConfigEntry = ConfigEntry[OrbitRemote]


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Set up what every knob shares: the editor's code, the knob's action and the websocket commands."""
    await hass.http.async_register_static_paths(
        [StaticPathConfig(CARD_URL, str(Path(__file__).parent / CARD_FILE), True)]
    )
    websocket.async_register(hass)

    async def send_rooms(call: ServiceCall) -> None:
        # the knob calls this when it connects; knob: its name, as in its action names
        node = str(call.data.get("knob") or "").replace("-", "_")
        for remote in _remotes(hass):
            if not node or remote.node == node:
                remote.check_firmware()
                hass.async_create_task(remote.async_send(scenes=True))

    hass.services.async_register(
        DOMAIN, "send_rooms", send_rooms, schema=vol.Schema({vol.Optional("knob"): cv.string})
    )

    @callback
    def scene_saved(event: Event) -> None:
        for remote in _remotes(hass):
            remote.on_scene_saved(event.data)

    hass.bus.async_listen(SCENE_EVENT, scene_saved)
    return True


def _remotes(hass: HomeAssistant) -> list[OrbitRemote]:
    return [
        e.runtime_data
        for e in hass.config_entries.async_loaded_entries(DOMAIN)
        if isinstance(getattr(e, "runtime_data", None), OrbitRemote)
    ]


async def async_setup_entry(hass: HomeAssistant, entry: OrbitConfigEntry) -> bool:
    """Set up one knob, and the editor in the sidebar."""
    remote = OrbitRemote(hass, entry)
    await remote.async_load()
    entry.runtime_data = remote
    # the Stay awake switch of 2.0's first builds is now a setting in the editor
    ents = er.async_get(hass)
    for e in er.async_entries_for_config_entry(ents, entry.entry_id):
        ents.async_remove(e.entity_id)
    # ESPHome updates the knob's device each time it connects, with the firmware's version
    remote.check_firmware()

    @callback
    def device_changed(event: Event) -> None:
        if event.data.get("device_id") == remote.device_id:
            remote.check_firmware()

    entry.async_on_unload(hass.bus.async_listen(dr.EVENT_DEVICE_REGISTRY_UPDATED, device_changed))
    if PANEL_URL not in hass.data.get(frontend.DATA_PANELS, {}):
        await panel_custom.async_register_panel(
            hass,
            frontend_url_path=PANEL_URL,
            webcomponent_name="orbit-remote-panel",
            sidebar_title="Orbit Remote",
            sidebar_icon="mdi:knob",
            module_url=f"{CARD_URL}?v={VERSION}",
            require_admin=True,
            config_panel_domain=DOMAIN,
        )
    return True


async def async_unload_entry(hass: HomeAssistant, entry: OrbitConfigEntry) -> bool:
    """Unload a knob; what waits to be saved is saved first. The last one takes the editor along."""
    await entry.runtime_data.async_flush()
    ir.async_delete_issue(hass, DOMAIN, ISSUE_FIRMWARE.format(entry.entry_id))
    if not [e for e in hass.config_entries.async_loaded_entries(DOMAIN) if e.entry_id != entry.entry_id]:
        frontend.async_remove_panel(hass, PANEL_URL, warn_if_unknown=False)
    return True


class OrbitRemote:
    """One knob: its layout, its scenes, and how to reach it."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        self.hass = hass
        self.entry = entry
        self.node: str = entry.data[CONF_NODE]
        self._store: Store[dict[str, Any]] = Store(hass, STORE_VERSION, f"{DOMAIN}.{entry.entry_id}")
        self.layout: dict[str, Any] | None = None
        # "<slot key>": "<slot as in the knob's flash>"; "" for a slot cleared here
        self.scenes: dict[str, str] = {}
        # slots cleared here while the knob was asleep: cleared on the knob when it next connects
        self.pending_clear: list[str] = []
        # on: the knob only dims, it does not sleep (for updates over Wi-Fi)
        self.stay_awake = False

    async def async_load(self) -> None:
        data = await self._store.async_load()
        if data is None:
            data = self._from_home_ring()
            if data:
                await self._store.async_save(data)
        data = data or {}
        self.layout = data.get("layout")
        self.scenes = data.get("scenes") or {}
        self.pending_clear = data.get("pending_clear") or []
        self.stay_awake = bool(data.get("stay_awake"))

    def _from_home_ring(self) -> dict[str, Any] | None:
        """The first time: take over the layout and the scenes' copy that Home Ring kept in template sensors."""
        out: dict[str, Any] = {}
        st = self.hass.states.get("sensor.home_ring_knob_layout")
        raw = st.attributes.get("data") if st else None
        if isinstance(raw, str) and raw.startswith("v1|"):
            try:
                j = json.loads(raw[3:])
                out["layout"] = {"f": j.get("f") or [], "o": j.get("o") or ""}
            except ValueError:
                pass
        st = self.hass.states.get("sensor.home_ring_knob_scenes")
        raw = st.attributes.get("data") if st else None
        if isinstance(raw, str) and raw.startswith("v1|"):
            try:
                out["scenes"] = {k.rpartition(":")[2]: v for k, v in json.loads(raw[3:]).items() if isinstance(v, str)}
            except (ValueError, AttributeError):
                pass
        if out:
            _LOGGER.info("Took over Home Ring's layout and scenes from its sensors")
        return out or None

    def _data(self) -> dict[str, Any]:
        return {"layout": self.layout, "scenes": self.scenes, "pending_clear": self.pending_clear, "stay_awake": self.stay_awake}

    async def async_flush(self) -> None:
        await self._store.async_save(self._data())

    def _save(self) -> None:
        self._store.async_delay_save(self._data, 1)
        async_dispatcher_send(self.hass, SIGNAL_UPDATED.format(self.entry.entry_id))

    # ---------- the knob's device ----------
    @property
    def device_id(self) -> str | None:
        """The knob's device in Home Assistant: the ESPHome device of that name, or else the one whose
        entity ids start with <node>_ (Home Assistant keeps entity ids when a device is renamed)."""
        devs = dr.async_get(self.hass)
        for ce in self.hass.config_entries.async_entries("esphome"):
            if str(ce.data.get("device_name") or "").replace("-", "_") == self.node:
                found = dr.async_entries_for_config_entry(devs, ce.entry_id)
                if found:
                    return found[0].id
        ents = er.async_get(self.hass)
        found: dict[str, int] = {}
        for e in ents.entities.values():
            if e.platform == "esphome" and e.device_id and e.entity_id.split(".", 1)[1].startswith(self.node + "_"):
                found[e.device_id] = found.get(e.device_id, 0) + 1
        return max(found, key=found.get) if found else None

    def device(self) -> dr.DeviceEntry | None:
        did = self.device_id
        return dr.async_get(self.hass).async_get(did) if did else None

    def firmware(self) -> str | None:
        """The Orbit Remote firmware the knob runs, as ESPHome reports it ("2.1.0 (ESPHome 2026.12.1)").
        None before 2.1.0, which did not report one."""
        dev = self.device()
        # with a project version, ESPHome writes "<version> (ESPHome <its version>)"; without, its own version only
        m = re.match(r"(\S+) \(ESPHome ", (dev.sw_version or "") if dev else "")
        return m.group(1) if m else None

    @callback
    def check_firmware(self) -> None:
        """A repair notice while the knob's firmware is older than this release's."""
        issue = ISSUE_FIRMWARE.format(self.entry.entry_id)
        dev = self.device()
        have = self.firmware()
        try:
            current = dev is None or (have is not None and AwesomeVersion(have) >= AwesomeVersion(FIRMWARE))
        except Exception:  # noqa: BLE001 - a version we cannot read counts as old
            current = False
        if current:
            ir.async_delete_issue(self.hass, DOMAIN, issue)
            return
        ir.async_create_issue(
            self.hass,
            DOMAIN,
            issue,
            is_fixable=False,
            is_persistent=False,
            severity=ir.IssueSeverity.WARNING,
            translation_key="old_firmware",
            translation_placeholders={
                "knob": dev.name_by_user or dev.name or self.entry.title,
                "installed": have or "from before 2.1.0",
                "firmware": FIRMWARE,
            },
        )

    def state(self) -> dict[str, Any]:
        """What the card needs."""
        return {
            "entry_id": self.entry.entry_id,
            "node": self.node,
            "title": self.entry.title,
            "device_id": self.device_id,
            "layout": self.layout,
            "scenes": self.scenes,
            "pending_clear": self.pending_clear,
            "stay_awake": self.stay_awake,
            "firmware": self.firmware(),
            "firmware_latest": FIRMWARE,
        }

    async def _call(self, action: str, data: dict[str, Any]) -> bool:
        """Call one of the knob's actions; False when it can't be reached (asleep, or an older firmware)."""
        service = f"{self.node}_{action}"
        if not self.hass.services.has_service("esphome", service):
            return False
        try:
            await self.hass.services.async_call("esphome", service, data, blocking=True)
        except Exception as err:  # noqa: BLE001 - a sleeping knob is normal, not an error
            _LOGGER.debug("The knob %s did not take %s: %s", self.node, action, err)
            return False
        return True

    # ---------- layout ----------
    async def async_set_layout(self, layout: dict[str, Any]) -> bool:
        self.layout = layout
        self._save()
        return await self.async_send(scenes=False)

    async def async_send(self, scenes: bool = True) -> bool:
        """Send the rooms (and, when the knob has just connected, the scenes) to the knob."""
        ok = await self._call(ACTION_SET_ROOMS, {"rooms": build_rooms(self.hass, self.layout)})
        if ok and scenes:
            await self._call(ACTION_SET_STAY_AWAKE, {"keep": self.stay_awake})
            # slots cleared while it slept first, so the scenes that follow do not bring them back
            for key in list(self.pending_clear):
                await self._call(ACTION_CLEAR_SCENE, {"key": key})
            await self._call(ACTION_SET_SCENES, {"scenes": "v1|" + json.dumps(self.scenes, separators=(",", ":"))})
        return ok

    async def async_set_stay_awake(self, on: bool) -> bool:
        """Kept here, so it can be set while the knob sleeps; it gets it now if awake, or when it next wakes."""
        self.stay_awake = on
        self._save()
        return await self._call(ACTION_SET_STAY_AWAKE, {"keep": on})

    # ---------- scenes ----------
    @callback
    def on_scene_saved(self, data: dict[str, Any]) -> None:
        """The knob saved (or cleared) a scene: keep a copy."""
        raw = str(data.get("key") or "")
        name, _, key = raw.rpartition(":")
        mine = data.get(ATTR_DEVICE_ID) == self.device_id if data.get(ATTR_DEVICE_ID) else name.replace("-", "_") == self.node
        if not mine or not key.startswith("sc") or len(key) > 15:
            return
        text = str(data.get("text") or "")
        self.scenes[key] = text
        if not text and key in self.pending_clear:
            self.pending_clear.remove(key)
        self._save()

    async def async_clear_scene(self, key: str) -> bool:
        """Clear a slot: here at once, on the knob now if it is awake, or else when it next connects."""
        self.scenes[key] = ""
        if key not in self.pending_clear:
            self.pending_clear.append(key)
        self._save()
        return await self._call(ACTION_CLEAR_SCENE, {"key": key})
