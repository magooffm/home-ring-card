"""The integration end to end, against a fake knob."""

from __future__ import annotations

import json

from homeassistant import config_entries
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import floor_registry as fr
from homeassistant.helpers import issue_registry as ir

from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.orbit_remote.const import CARD_URL, DOMAIN, SCENE_EVENT
from custom_components.orbit_remote.rooms import build_rooms


def house(hass: HomeAssistant) -> None:
    """Two floors, three rooms, a light group, a raffstore, a thermostat, a hidden lamp."""
    floors = fr.async_get(hass)
    ground = floors.async_create("Ground floor", level=0)
    first = floors.async_create("First floor", level=1)
    areas = ar.async_get(hass)
    kitchen = areas.async_create("Kitchen", floor_id=ground.floor_id)
    living = areas.async_create("Living Room", floor_id=ground.floor_id)
    bed = areas.async_create("Bedroom", floor_id=first.floor_id)
    ents = er.async_get(hass)

    def add(eid, area, state, **attrs):
        domain, obj = eid.split(".")
        ents.async_get_or_create(domain, "test", obj, suggested_object_id=obj)
        ents.async_update_entity(eid, area_id=area.id if area else None)
        hass.states.async_set(eid, state, attrs)

    add("light.kitchen_ceiling", kitchen, "on", friendly_name="Kitchen Ceiling", supported_color_modes=["color_temp", "hs"],
        min_color_temp_kelvin=2200, max_color_temp_kelvin=6500)
    add("light.kitchen_spot_1", kitchen, "on", friendly_name="Kitchen Spot 1", supported_color_modes=["brightness"])
    add("light.kitchen_spot_2", kitchen, "off", friendly_name="Kitchen Spot 2", supported_color_modes=["brightness"])
    add("light.kitchen_spots", kitchen, "on", friendly_name="Kitchen Spots", supported_color_modes=["brightness"],
        entity_id=["light.kitchen_spot_1", "light.kitchen_spot_2"])
    add("cover.living_room_raffstore", living, "open", friendly_name="Living Room Raffstore", supported_features=255, current_position=40)
    add("climate.bedroom", bed, "heat", friendly_name="Bedroom", min_temp=7, max_temp=28)
    add("light.bedroom_hidden", bed, "off", friendly_name="Bedroom Hidden", supported_color_modes=["onoff"])
    ents.async_update_entity("light.bedroom_hidden", hidden_by=er.RegistryEntryHider.USER)
    add("sensor.outside", None, "7.1", friendly_name="Outside", device_class="temperature")


def rooms_of(text: str) -> dict:
    assert text.startswith("v1|")
    return json.loads(text[3:])


async def test_everything_without_a_layout(hass: HomeAssistant) -> None:
    house(hass)
    r = rooms_of(build_rooms(hass, None))
    assert [f["n"] for f in r["f"]] == ["Ground floor", "First floor"]
    kitchen = r["f"][0]["r"][0]
    assert kitchen["n"] == "Kitchen"
    names = [i["n"] for i in kitchen["i"]]
    assert names == ["Ceiling", "Spot 1", "Spot 2", "Spots"]
    ceiling = kitchen["i"][0]
    assert ceiling["t"] == [2200, 6500] and ceiling["c"] == 1 and ceiling["k"] == "l"
    group = kitchen["i"][3]
    assert [m["n"] for m in group["m"]] == ["Spot 1", "Spot 2"]
    raff = r["f"][0]["r"][1]["i"][0]
    assert raff == {"e": "cover.living_room_raffstore", "n": "Raffstore", "k": "b", "a": 1}
    bedroom = r["f"][1]["r"][0]["i"]
    assert [i["e"] for i in bedroom] == ["climate.bedroom"]          # the hidden lamp is left out
    assert bedroom[0]["r"] == [7, 28]
    assert r["o"] == ""


async def test_from_a_layout(hass: HomeAssistant) -> None:
    house(hass)
    layout = {"f": [{"n": "Mine", "r": [
        {"n": "Cosy", "i": [{"e": "climate.bedroom", "n": "Warm"}, {"e": "light.gone", "n": "Gone"}, {"e": "light.kitchen_spots", "n": "Spots"}]},
        {"n": "Empty", "i": []}]}], "o": "sensor.outside"}
    r = rooms_of(build_rooms(hass, layout))
    assert len(r["f"]) == 1 and len(r["f"][0]["r"]) == 1              # the empty room is left out
    items = r["f"][0]["r"][0]["i"]
    assert [i["n"] for i in items] == ["Warm", "Spots"]               # in the layout's order, the missing light left out
    assert len(items[1]["m"]) == 2
    assert r["o"] == "sensor.outside"


async def test_config_flow(hass: HomeAssistant, frontend_stub) -> None:
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    assert result["type"] is FlowResultType.FORM and result["errors"] == {"base": "no_knob"}
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["errors"] == {"base": "no_knob"}                     # submitting again without a knob
    from .conftest import FakeKnob
    FakeKnob(hass)
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    assert result["type"] is FlowResultType.FORM and not result.get("errors")
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {"node": "orbit_remote"})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["data"] == {"node": "orbit_remote"} and result["title"] == "Orbit Remote"
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": config_entries.SOURCE_USER})
    assert result["errors"] == {"base": "no_knob"}                     # the only knob is taken


async def test_editor_in_the_sidebar(hass: HomeAssistant, entry, hass_client) -> None:
    from homeassistant.components.frontend import DATA_PANELS
    panel = hass.data[DATA_PANELS]["orbit-remote"]
    assert panel.sidebar_title == "Orbit Remote" and panel.require_admin
    assert panel.config["_panel_custom"]["name"] == "orbit-remote-panel"
    assert panel.config["_panel_custom"]["module_url"].startswith(CARD_URL)
    client = await hass_client()
    resp = await client.get(CARD_URL)
    assert resp.status == 200
    assert "customElements.define('orbit-remote-panel'" in await resp.text()
    # gone with the last knob
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert "orbit-remote" not in hass.data[DATA_PANELS]


async def test_layout_from_the_card(hass: HomeAssistant, entry, knob, hass_ws_client) -> None:
    house(hass)
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "orbit_remote/subscribe"})
    assert (await ws.receive_json())["success"]
    first = (await ws.receive_json())["event"]
    assert first["layout"] is None and first["node"] == "orbit_remote" and first["entry_id"] == entry.entry_id

    layout = {"f": [{"n": "G", "r": [{"n": "Kitchen", "i": [{"e": "light.kitchen_ceiling", "n": "Top"}]}]}], "o": "sensor.outside"}
    await ws.send_json({"id": 2, "type": "orbit_remote/set_layout", "layout": layout})
    msgs = [await ws.receive_json(), await ws.receive_json()]
    result = next(m for m in msgs if m.get("id") == 2 and m["type"] == "result")
    assert result["success"] and result["result"] == {"sent": True}
    update = next(m for m in msgs if m["type"] == "event")
    assert update["event"]["layout"] == layout
    sent = rooms_of(knob.of("set_rooms")[-1]["rooms"])
    assert sent["f"][0]["r"][0]["i"][0]["n"] == "Top" and sent["o"] == "sensor.outside"

    # asleep: saved all the same, sent when it next connects
    knob.awake = False
    layout["f"][0]["r"][0]["i"][0]["n"] = "Ceiling light"
    await ws.send_json({"id": 3, "type": "orbit_remote/set_layout", "layout": layout})
    msgs = [await ws.receive_json(), await ws.receive_json()]
    assert next(m for m in msgs if m.get("id") == 3 and m["type"] == "result")["result"] == {"sent": False}
    knob.awake = True
    await hass.services.async_call(DOMAIN, "send_rooms", {"knob": "orbit-remote"}, blocking=True)
    await hass.async_block_till_done()
    assert rooms_of(knob.of("set_rooms")[-1]["rooms"])["f"][0]["r"][0]["i"][0]["n"] == "Ceiling light"
    assert knob.of("set_scenes")[-1] == {"scenes": "v1|{}"}


async def test_layout_kept_over_a_restart(hass: HomeAssistant, entry, knob, hass_ws_client) -> None:
    ws = await hass_ws_client(hass)
    layout = {"f": [{"n": "G", "r": []}], "o": ""}
    await ws.send_json({"id": 1, "type": "orbit_remote/set_layout", "layout": layout})
    assert (await ws.receive_json())["success"]
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.runtime_data.layout == layout


async def test_not_admin(hass: HomeAssistant, entry, hass_ws_client, hass_read_only_access_token) -> None:
    ws = await hass_ws_client(hass, hass_read_only_access_token)
    await ws.send_json({"id": 1, "type": "orbit_remote/set_layout", "layout": {"f": []}})
    msg = await ws.receive_json()
    assert not msg["success"] and msg["error"]["code"] == "unauthorized"


async def test_scenes(hass: HomeAssistant, entry, knob, hass_ws_client) -> None:
    remote = entry.runtime_data
    hass.bus.async_fire(SCENE_EVENT, {"key": "orbit-remote:sc0123abcd0", "text": "1700000000\nlight.a|1|50|0|0|0|0"})
    hass.bus.async_fire(SCENE_EVENT, {"key": "other-knob:sc0123abcd1", "text": "x"})       # not this knob
    await hass.async_block_till_done()
    assert remote.scenes == {"sc0123abcd0": "1700000000\nlight.a|1|50|0|0|0|0"}

    # cleared while the knob sleeps: kept as "" and pending
    knob.awake = False
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "orbit_remote/clear_scene", "key": "sc0123abcd0"})
    msg = await ws.receive_json()
    assert msg["success"] and msg["result"] == {"sent": False}
    assert remote.scenes["sc0123abcd0"] == "" and remote.pending_clear == ["sc0123abcd0"]

    # it wakes and asks: the clear goes first, then the scenes
    knob.awake = True
    await hass.services.async_call(DOMAIN, "send_rooms", {"knob": "orbit_remote"}, blocking=True)
    await hass.async_block_till_done()
    order = [a for a, _ in knob.calls]
    assert order.index("clear_scene") < order.index("set_scenes")
    assert knob.of("clear_scene") == [{"key": "sc0123abcd0"}]
    # the knob confirms with an empty slot
    hass.bus.async_fire(SCENE_EVENT, {"key": "orbit-remote:sc0123abcd0", "text": ""})
    await hass.async_block_till_done()
    assert remote.pending_clear == []

    await ws.send_json({"id": 2, "type": "orbit_remote/clear_scene", "key": "nonsense"})
    assert not (await ws.receive_json())["success"]


async def test_scene_event_by_device(hass: HomeAssistant, entry) -> None:
    """ESPHome adds the knob's device id to its events; that decides whose scene it is."""
    devs = dr.async_get(hass)
    other = MockConfigEntry(domain="esphome")
    other.add_to_hass(hass)
    dev = devs.async_get_or_create(config_entry_id=other.entry_id, identifiers={("esphome", "aa:bb")}, name="Orbit Remote")
    er.async_get(hass).async_get_or_create("sensor", "esphome", "aa:bb-battery", suggested_object_id="orbit_remote_battery", device_id=dev.id)
    hass.bus.async_fire(SCENE_EVENT, {"device_id": dev.id, "key": "renamed:sc0123abcd2", "text": "t"})
    hass.bus.async_fire(SCENE_EVENT, {"device_id": "someone-else", "key": "orbit-remote:sc0123abcd1", "text": "t"})
    await hass.async_block_till_done()
    assert entry.runtime_data.scenes == {"sc0123abcd2": "t"}


async def test_knob_found_by_its_esphome_name(hass: HomeAssistant, entry) -> None:
    """A knob renamed to orbit-remote keeps its old entity ids; its ESPHome entry still names it."""
    esp = MockConfigEntry(domain="esphome", data={"device_name": "orbit-remote"})
    esp.add_to_hass(hass)
    dev = dr.async_get(hass).async_get_or_create(config_entry_id=esp.entry_id, identifiers={("esphome", "11:22")}, name="Orbit Remote")
    er.async_get(hass).async_get_or_create("sensor", "esphome", "11:22-battery", suggested_object_id="home_ring_knob_battery", device_id=dev.id)
    assert entry.runtime_data.device_id == dev.id


async def test_stay_awake(hass: HomeAssistant, entry, knob, hass_ws_client) -> None:
    """Kept by the integration, pushed to the knob now if awake, and again each time it connects."""
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "orbit_remote/set_stay_awake", "on": True})
    msg = await ws.receive_json()
    assert msg["result"] == {"sent": True} and knob.of("set_stay_awake") == [{"keep": True}]
    knob.awake = False
    await ws.send_json({"id": 2, "type": "orbit_remote/set_stay_awake", "on": False})
    assert (await ws.receive_json())["result"] == {"sent": False}
    knob.awake = True
    await hass.services.async_call(DOMAIN, "send_rooms", {"knob": "orbit_remote"}, blocking=True)
    await hass.async_block_till_done()
    assert knob.of("set_stay_awake")[-1] == {"keep": False}
    assert entry.runtime_data.state()["stay_awake"] is False
    assert er.async_entries_for_config_entry(er.async_get(hass), entry.entry_id) == []   # no entities of its own


async def test_no_integration(hass: HomeAssistant, frontend_stub, hass_ws_client) -> None:
    from homeassistant.setup import async_setup_component
    assert await async_setup_component(hass, DOMAIN, {})
    ws = await hass_ws_client(hass)
    await ws.send_json({"id": 1, "type": "orbit_remote/subscribe"})
    msg = await ws.receive_json()
    assert not msg["success"] and msg["error"]["code"] == "not_found"


async def test_takes_over_home_ring(hass: HomeAssistant, frontend_stub, knob) -> None:
    """Added for the first time next to Home Ring's sensors: their layout and scenes come along."""
    hass.states.async_set("sensor.home_ring_knob_layout", "2026-12-20", {"data": 'v1|{"f":[{"n":"G","r":[]}],"o":"sensor.outside"}'})
    hass.states.async_set("sensor.home_ring_knob_scenes", "2026-12-20", {"data": 'v1|{"home-ring-knob:sc0123abcd0":"t"}'})
    e = MockConfigEntry(domain=DOMAIN, data={"node": "orbit_remote"}, unique_id="orbit_remote")
    e.add_to_hass(hass)
    assert await hass.config_entries.async_setup(e.entry_id)
    assert e.runtime_data.layout == {"f": [{"n": "G", "r": []}], "o": "sensor.outside"}
    assert e.runtime_data.scenes == {"sc0123abcd0": "t"}


async def test_firmware_notice(hass: HomeAssistant, entry) -> None:
    """A repair notice while the knob runs older firmware than the integration came with; gone once updated."""
    esp = MockConfigEntry(domain="esphome", data={"device_name": "orbit-remote"})
    esp.add_to_hass(hass)
    devs = dr.async_get(hass)
    issue = ("orbit_remote", f"old_firmware_{entry.entry_id}")
    issues = ir.async_get(hass)
    # 2.0.0 had no project: ESPHome reports only its own version
    dev = devs.async_get_or_create(config_entry_id=esp.entry_id, identifiers={("esphome", "11:22")}, name="Orbit Remote",
                                   manufacturer="Espressif", sw_version="2026.12.1 (Dec 20 2026, 10:00:00)")
    await hass.async_block_till_done()
    found = issues.async_get_issue(*issue)
    assert found and found.translation_placeholders["installed"] == "from before 2.1.0"
    assert entry.runtime_data.state()["firmware"] is None
    devs.async_update_device(dev.id, manufacturer="Waveshare", sw_version="2.0.9 (ESPHome 2026.12.1)")
    await hass.async_block_till_done()
    assert issues.async_get_issue(*issue).translation_placeholders["installed"] == "2.0.9"
    devs.async_update_device(dev.id, sw_version="2.1.0 (ESPHome 2027.1.0)")
    await hass.async_block_till_done()
    assert issues.async_get_issue(*issue) is None
    assert entry.runtime_data.state()["firmware"] == "2.1.0"
    # also checked when the knob asks for its rooms
    devs.async_update_device(dev.id, sw_version="1.0.0 (ESPHome 2026.12.1)")
    await hass.async_block_till_done()
    assert issues.async_get_issue(*issue)
    await hass.config_entries.async_unload(entry.entry_id)
    assert issues.async_get_issue(*issue) is None


async def test_no_notice_without_a_knob(hass: HomeAssistant, entry) -> None:
    """No knob device found (yet): nothing to say."""
    assert ir.async_get(hass).async_get_issue("orbit_remote", f"old_firmware_{entry.entry_id}") is None
