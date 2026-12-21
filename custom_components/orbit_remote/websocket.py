"""What the card asks: the knob's state (kept up to date), saving the layout, sending, clearing a scene."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect

from .const import DOMAIN, SIGNAL_UPDATED


@callback
def async_register(hass: HomeAssistant) -> None:
    websocket_api.async_register_command(hass, ws_subscribe)
    websocket_api.async_register_command(hass, ws_set_layout)
    websocket_api.async_register_command(hass, ws_send)
    websocket_api.async_register_command(hass, ws_clear_scene)
    websocket_api.async_register_command(hass, ws_set_stay_awake)


def _remote(hass: HomeAssistant, entry_id: str | None):
    entries = [e for e in hass.config_entries.async_loaded_entries(DOMAIN) if getattr(e, "runtime_data", None)]
    for e in entries:
        if entry_id is None or e.entry_id == entry_id:
            return e.runtime_data
    return None


def _not_found(connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    connection.send_error(msg["id"], "not_found", "No Orbit Remote set up: add the integration first")


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/subscribe", vol.Optional("entry_id"): str})
@callback
def ws_subscribe(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The knob's layout, scenes and names now, and again each time they change."""
    remote = _remote(hass, msg.get("entry_id"))
    if remote is None:
        _not_found(connection, msg)
        return

    @callback
    def send() -> None:
        connection.send_message(websocket_api.event_message(msg["id"], remote.state()))

    connection.subscriptions[msg["id"]] = async_dispatcher_connect(hass, SIGNAL_UPDATED.format(remote.entry.entry_id), send)
    connection.send_result(msg["id"])
    send()


LAYOUT = vol.Schema({vol.Required("f"): list, vol.Optional("o"): vol.Any(str, None)}, extra=vol.ALLOW_EXTRA)


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/set_layout", vol.Optional("entry_id"): str, vol.Required("layout"): LAYOUT}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_set_layout(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Save the layout and send it to the knob if it is awake."""
    remote = _remote(hass, msg.get("entry_id"))
    if remote is None:
        _not_found(connection, msg)
        return
    sent = await remote.async_set_layout({"f": msg["layout"]["f"], "o": msg["layout"].get("o") or ""})
    connection.send_result(msg["id"], {"sent": sent})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/send", vol.Optional("entry_id"): str})
@websocket_api.async_response
async def ws_send(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Send the layout to the knob now."""
    remote = _remote(hass, msg.get("entry_id"))
    if remote is None:
        _not_found(connection, msg)
        return
    connection.send_result(msg["id"], {"sent": await remote.async_send(scenes=False)})


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/clear_scene", vol.Optional("entry_id"): str, vol.Required("key"): vol.Match(r"^sc[0-9a-f]{8}[0-9]$")}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_clear_scene(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Clear a scene slot, on the knob now or when it next connects."""
    remote = _remote(hass, msg.get("entry_id"))
    if remote is None:
        _not_found(connection, msg)
        return
    connection.send_result(msg["id"], {"sent": await remote.async_clear_scene(msg["key"])})


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/set_stay_awake", vol.Optional("entry_id"): str, vol.Required("on"): bool}
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_set_stay_awake(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Keep the knob awake (for updates), or let it sleep again."""
    remote = _remote(hass, msg.get("entry_id"))
    if remote is None:
        _not_found(connection, msg)
        return
    connection.send_result(msg["id"], {"sent": await remote.async_set_stay_awake(msg["on"])})
