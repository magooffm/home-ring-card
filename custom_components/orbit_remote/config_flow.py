"""Adding a knob: pick it from the ESPHome devices that have the knob's set_rooms action."""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from homeassistant.config_entries import ConfigFlow, ConfigFlowResult

from .const import ACTION_SET_ROOMS, CONF_NODE, DOMAIN

SUFFIX = "_" + ACTION_SET_ROOMS


class OrbitRemoteConfigFlow(ConfigFlow, domain=DOMAIN):
    """Set up an Orbit Remote."""

    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input and CONF_NODE in user_input:
            node = user_input[CONF_NODE]
            await self.async_set_unique_id(node)
            self._abort_if_unique_id_configured()
            return self.async_create_entry(title=node.replace("_", " ").title(), data={CONF_NODE: node})

        taken = {e.unique_id for e in self._async_current_entries()}
        knobs = sorted(
            s[: -len(SUFFIX)]
            for s in self.hass.services.async_services_for_domain("esphome")
            if s.endswith(SUFFIX) and s[: -len(SUFFIX)] not in taken
        )
        if not knobs:
            # Home Assistant only knows a knob's actions once it has connected since Home Assistant started
            return self.async_show_form(step_id="user", data_schema=vol.Schema({}), errors={"base": "no_knob"})
        return self.async_show_form(
            step_id="user", data_schema=vol.Schema({vol.Required(CONF_NODE, default=knobs[0]): vol.In(knobs)})
        )
