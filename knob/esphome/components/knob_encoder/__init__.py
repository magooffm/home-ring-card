"""The rotary knob of the Waveshare ESP32-S3-Knob-Touch-LCD-1.8.

The knob is not a quadrature encoder: pin A goes low once per click clockwise and pin B once per click
anticlockwise. Both are sampled every millisecond in a timer, so no click is lost while the main loop is
busy, and a click counts only once its pin has been low for `min_pulse` in a row, which ignores the
microsecond flickers each click causes on the other pin. `on_turn` reports the net steps since it last ran.
"""

from esphome import automation, pins
import esphome.codegen as cg
import esphome.config_validation as cv
from esphome.const import CONF_ID, CONF_PIN_A, CONF_PIN_B

CONF_ON_TURN = "on_turn"
CONF_MIN_PULSE = "min_pulse"
CONF_REVERSAL_LOCKOUT = "reversal_lockout"
CONF_LOG_PULSES = "log_pulses"

knob_encoder_ns = cg.esphome_ns.namespace("knob_encoder")
KnobEncoder = knob_encoder_ns.class_("KnobEncoder", cg.Component)

CONFIG_SCHEMA = cv.Schema(
    {
        cv.GenerateID(): cv.declare_id(KnobEncoder),
        cv.Required(CONF_PIN_A): pins.internal_gpio_input_pin_schema,
        cv.Required(CONF_PIN_B): pins.internal_gpio_input_pin_schema,
        # a pin must be low this long in a row to count as a click
        cv.Optional(CONF_MIN_PULSE, default="3ms"): cv.All(
            cv.positive_time_period_milliseconds, cv.Range(min=cv.TimePeriod(milliseconds=1), max=cv.TimePeriod(milliseconds=50))
        ),
        # a click the other way this soon after a click is bounce
        cv.Optional(CONF_REVERSAL_LOCKOUT, default="40ms"): cv.positive_time_period_milliseconds,
        # log every pulse with its length and whether it counted (for tuning the two above)
        cv.Optional(CONF_LOG_PULSES, default=False): cv.boolean,
        cv.Optional(CONF_ON_TURN): automation.validate_automation({}),
    }
).extend(cv.COMPONENT_SCHEMA)

_CALLBACK_AUTOMATIONS = (
    automation.CallbackAutomation(CONF_ON_TURN, "add_on_turn_callback", [(cg.int32, "steps")]),
)


async def to_code(config):
    var = cg.new_Pvariable(config[CONF_ID])
    await cg.register_component(var, config)
    await cg.add_pin(var.set_pin_a, config[CONF_PIN_A])
    await cg.add_pin(var.set_pin_b, config[CONF_PIN_B])
    cg.add(var.set_min_low_ms(config[CONF_MIN_PULSE].total_milliseconds))
    cg.add(var.set_reversal_lockout_ms(config[CONF_REVERSAL_LOCKOUT].total_milliseconds))
    cg.add(var.set_log_pulses(config[CONF_LOG_PULSES]))
    await automation.build_callback_automations(var, config, _CALLBACK_AUTOMATIONS)
