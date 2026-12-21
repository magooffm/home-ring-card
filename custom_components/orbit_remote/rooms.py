"""The room list the knob takes: "v1|" then compact JSON.

{"f":[{"n":"Ground floor","r":[{"n":"Kitchen","i":[{"e":"light.kitchen_ceiling","n":"Ceiling","k":"l"}]}]}],"o":"..."}
  k: l light, b blind, s speaker, h heating; a light group also has "m": [{"e": ..., "n": ...}] (its lights)
  what a thing can do: "d": 0 a light that only switches, "t": [min, max] warm/cool in kelvin, "c": 1 colour,
  "r": [min, max] a thermostat's range, "a": 1 a blind whose slats tilt. "o": the outside temperature sensor.

From the layout made in the card; without one, every light, blind, speaker and thermostat that has a room and
is not hidden, by Home Assistant's floors.
"""

from __future__ import annotations

import json
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers import floor_registry as fr

KINDS = {"light": "l", "cover": "b", "media_player": "s", "climate": "h"}
ORDER = list(KINDS)
COLOUR_MODES = {"hs", "xy", "rgb", "rgbw", "rgbww"}


def strip_room(name: str, room: str | None) -> str:
    """ "Kitchen Ceiling" in the kitchen is "Ceiling"."""
    if room and name.lower().startswith(room.lower() + " ") and len(name) > len(room) + 1:
        return name[len(room):].strip()
    return name


def area_of(hass: HomeAssistant, entity_id: str) -> str | None:
    """The entity's area, or its device's."""
    ent = er.async_get(hass).async_get(entity_id)
    if ent is None:
        return None
    if ent.area_id:
        return ent.area_id
    if ent.device_id:
        dev = dr.async_get(hass).async_get(ent.device_id)
        return dev.area_id if dev else None
    return None


def _num(v: Any, default: float) -> float:
    try:
        return float(v) if v is not None else default
    except (TypeError, ValueError):
        return default


def caps(hass: HomeAssistant, entity_id: str) -> dict[str, Any]:
    """What a thing can do, which does not change: sent once, so the knob need not follow it."""
    st = hass.states.get(entity_id)
    a = st.attributes if st else {}
    out: dict[str, Any] = {}
    domain = entity_id.split(".", 1)[0]
    if domain == "light":
        modes = list(a.get("supported_color_modes") or [])
        if modes == ["onoff"]:
            out["d"] = 0
        if "color_temp" in modes:
            out["t"] = [int(_num(a.get("min_color_temp_kelvin"), 2000)), int(_num(a.get("max_color_temp_kelvin"), 6500))]
        if COLOUR_MODES.intersection(modes):
            out["c"] = 1
    elif domain == "cover":
        if int(_num(a.get("supported_features"), 0)) & 128:
            out["a"] = 1
    elif domain == "climate":
        out["r"] = [_num(a.get("min_temp"), 5), _num(a.get("max_temp"), 30)]
    return out


def thing(hass: HomeAssistant, entity_id: str, name: str, room: str | None) -> dict[str, Any]:
    """One thing as the knob wants it: its kind, what it can do, and a light group's lights."""
    domain = entity_id.split(".", 1)[0]
    item: dict[str, Any] = {"e": entity_id, "n": name, "k": KINDS[domain], **caps(hass, entity_id)}
    st = hass.states.get(entity_id)
    members = st.attributes.get("entity_id") if st and domain == "light" else None
    if isinstance(members, (list, tuple)) and members:
        areas = ar.async_get(hass)
        out = []
        for m in members:
            if not str(m).startswith("light."):
                continue
            ms = hass.states.get(m)
            mn = (ms.attributes.get("friendly_name") if ms else None) or m
            ma = area_of(hass, m)
            area = areas.async_get_area(ma) if ma else None
            out.append({"e": m, "n": strip_room(mn, area.name if area else room), **caps(hass, m)})
        if out:
            item["m"] = out
    return item


def _usable(hass: HomeAssistant, entity_id: str) -> bool:
    st = hass.states.get(entity_id)
    return entity_id.split(".", 1)[0] in KINDS and st is not None and st.attributes.get("friendly_name") is not None


def _from_layout(hass: HomeAssistant, layout: dict[str, Any]) -> list[dict[str, Any]]:
    floors = []
    for f in layout.get("f") or []:
        rooms = []
        for rm in f.get("r") or []:
            # left out: things since removed from Home Assistant (they stay in the layout in case they come back)
            items = [thing(hass, x["e"], x.get("n") or x["e"], rm.get("n")) for x in rm.get("i") or [] if _usable(hass, x.get("e", ""))]
            if items:
                rooms.append({"n": rm.get("n") or "", "i": items})
        if rooms:
            floors.append({"n": f.get("n") or "", "r": rooms})
    return floors


def _everything(hass: HomeAssistant) -> list[dict[str, Any]]:
    ents = er.async_get(hass)
    areas = ar.async_get(hass)
    by_area: dict[str, list[str]] = {}
    for st in hass.states.async_all(ORDER):
        e = st.entity_id
        entry = ents.async_get(e)
        if entry is None or entry.hidden or not _usable(hass, e):
            continue
        a = area_of(hass, e)
        if a and areas.async_get_area(a):
            by_area.setdefault(a, []).append(e)

    def room(area_id: str) -> dict[str, Any]:
        name = areas.async_get_area(area_id).name
        items = sorted(by_area[area_id], key=lambda e: (ORDER.index(e.split(".", 1)[0]), e))
        return {"n": name, "i": [thing(hass, e, strip_room(hass.states.get(e).attributes["friendly_name"], name), name) for e in items]}

    floors, used = [], set()
    for fl in fr.async_get(hass).async_list_floors():
        here = sorted((a.id for a in areas.async_list_areas() if a.floor_id == fl.floor_id and a.id in by_area), key=lambda a: areas.async_get_area(a).name)
        used.update(here)
        if here:
            floors.append({"n": fl.name, "r": [room(a) for a in here]})
    rest = sorted((a for a in by_area if a not in used), key=lambda a: areas.async_get_area(a).name)
    if rest:
        floors.append({"n": "Other rooms" if floors else "Home", "r": [room(a) for a in rest]})
    return floors


def build_rooms(hass: HomeAssistant, layout: dict[str, Any] | None) -> str:
    """The text for the knob's set_rooms action."""
    floors = _from_layout(hass, layout) if layout else _everything(hass)
    out = {"f": floors, "o": (layout or {}).get("o") or ""}
    return "v1|" + json.dumps(out, separators=(",", ":"), ensure_ascii=False)
