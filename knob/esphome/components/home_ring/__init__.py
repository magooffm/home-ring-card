"""Home Ring on the knob: the ring of rooms, the ring of things in a room, and the screen to adjust one.

The room list comes from Home Assistant (see knob/home-assistant/home_ring_knob_rooms.yaml) through
`set_rooms()`. The ring follows every thing in it live, and sends a change once the knob has rested.
Turn to choose, tap to open, tap the centre to go back.
"""

from esphome import automation
import esphome.codegen as cg
from esphome.components import number
from esphome.components.lvgl import defines as lv_defines
from esphome.components.lvgl.lv_validation import lv_font
import esphome.config_validation as cv
from esphome.const import CONF_ID

DEPENDENCIES = ["lvgl", "api", "json"]

CONF_FONT_SMALL = "font_small"
CONF_FONT_TEXT = "font_text"
CONF_FONT_NAME = "font_name"
CONF_FONT_TITLE = "font_title"
CONF_FONT_VALUE = "font_value"
CONF_FONT_ICONS = "font_icons"
CONF_STEP_NUMBER = "step_number"
CONF_SEND_DELAY_NUMBER = "send_delay_number"
CONF_ON_FEEDBACK = "on_feedback"

home_ring_ns = cg.esphome_ns.namespace("home_ring")
HomeRing = home_ring_ns.class_("HomeRing", cg.Component)

FONTS = (CONF_FONT_SMALL, CONF_FONT_TEXT, CONF_FONT_NAME, CONF_FONT_TITLE, CONF_FONT_VALUE, CONF_FONT_ICONS)


def _lvgl_features(config):
    # the room names are drawn rotated along their slices; LVGL draws rotated objects only with this on
    lv_defines.add_define("LV_COLOR_SCREEN_TRANSP", "1")
    return config


CONFIG_SCHEMA = cv.All(cv.Schema(
    {
        cv.GenerateID(): cv.declare_id(HomeRing),
        # fonts from font: (marked as used by LVGL, so they get built for it)
        **{cv.Required(f): lv_font for f in FONTS},
        # percent per knob step (lights, blinds, volume)
        cv.Required(CONF_STEP_NUMBER): cv.use_id(number.Number),
        # how long the knob must rest before a value is sent, in ms
        cv.Required(CONF_SEND_DELAY_NUMBER): cv.use_id(number.Number),
        # kind: 0 a step, 1 an end stop (or a step that changed nothing), 2 a tap
        cv.Optional(CONF_ON_FEEDBACK): automation.validate_automation({}),
    }
).extend(cv.COMPONENT_SCHEMA), _lvgl_features)

_CALLBACK_AUTOMATIONS = (
    automation.CallbackAutomation(CONF_ON_FEEDBACK, "add_on_feedback_callback", [(cg.int32, "kind")]),
)


async def to_code(config):
    var = cg.new_Pvariable(config[CONF_ID])
    await cg.register_component(var, config)
    for f in FONTS:
        font = await cg.get_variable(config[f])
        cg.add(getattr(var, "set_" + f)(font.get_lv_font()))
    cg.add(var.set_step_number(await cg.get_variable(config[CONF_STEP_NUMBER])))
    cg.add(var.set_send_delay_number(await cg.get_variable(config[CONF_SEND_DELAY_NUMBER])))
    cg.add_define("USE_API_HOMEASSISTANT_SERVICES")
    cg.add_define("USE_API_HOMEASSISTANT_STATES")
    await automation.build_callback_automations(var, config, _CALLBACK_AUTOMATIONS)
