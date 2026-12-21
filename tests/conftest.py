"""A Home Assistant with a fake knob: its ESPHome actions record what they are sent."""

from __future__ import annotations

import pytest

from homeassistant.components.frontend import DATA_EXTRA_JS_URL_ES5, DATA_EXTRA_MODULE_URL, DATA_PANELS
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.exceptions import HomeAssistantError
from homeassistant.setup import async_setup_component

from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.orbit_remote.const import DOMAIN


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    yield


@pytest.fixture
async def frontend_stub(hass: HomeAssistant):
    """The frontend without its (large) package: only what registering a panel needs."""
    await async_setup_component(hass, "http", {})
    hass.data[DATA_EXTRA_MODULE_URL] = set()
    hass.data[DATA_EXTRA_JS_URL_ES5] = set()
    hass.data[DATA_PANELS] = {}
    hass.config.components.update({"frontend", "panel_custom"})


class FakeKnob:
    """esphome.orbit_remote_* actions; awake decides whether they work."""

    def __init__(self, hass: HomeAssistant, node: str = "orbit_remote") -> None:
        self.calls: list[tuple[str, dict]] = []
        self.awake = True
        for action in ("set_rooms", "set_scenes", "clear_scene", "try_vibration", "set_stay_awake"):
            hass.services.async_register("esphome", f"{node}_{action}", self._handler(action))

    def _handler(self, action: str):
        async def handle(call: ServiceCall) -> None:
            if not self.awake:
                raise HomeAssistantError("not connected")
            self.calls.append((action, dict(call.data)))

        return handle

    def of(self, action: str) -> list[dict]:
        return [d for a, d in self.calls if a == action]


@pytest.fixture
def knob(hass: HomeAssistant) -> FakeKnob:
    return FakeKnob(hass)


@pytest.fixture
async def entry(hass: HomeAssistant, frontend_stub, knob) -> MockConfigEntry:
    e = MockConfigEntry(domain=DOMAIN, data={"node": "orbit_remote"}, unique_id="orbit_remote", title="Orbit Remote")
    e.add_to_hass(hass)
    assert await hass.config_entries.async_setup(e.entry_id)
    await hass.async_block_till_done()
    return e
