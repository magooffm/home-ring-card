"""Constants for Orbit Remote."""

DOMAIN = "orbit_remote"
VERSION = "2.1.0"

# the knob firmware this release comes with (the project version in knob/esphome/orbit-remote.yaml). Raised
# only when the firmware changes: a knob with an older one gets a repair notice asking to install it again.
FIRMWARE = "2.1.0"
ISSUE_FIRMWARE = "old_firmware_{}"

# the knob's name as in its ESPHome action names: esphome.<node>_set_rooms
CONF_NODE = "node"

# the event the knob fires when it saves a scene: {"key": "<knob name>:<slot key>", "text": "<slot>"}
SCENE_EVENT = "esphome.orbit_remote_scene_saved"

# the editor: a panel in the sidebar
PANEL_URL = "orbit-remote"
CARD_URL = "/orbit_remote/orbit-remote-panel.js"
CARD_FILE = "frontend/orbit-remote-panel.js"

# the knob's own actions (ESPHome user actions)
ACTION_SET_ROOMS = "set_rooms"
ACTION_SET_SCENES = "set_scenes"
ACTION_CLEAR_SCENE = "clear_scene"
ACTION_SET_STAY_AWAKE = "set_stay_awake"

SIGNAL_UPDATED = "orbit_remote_updated_{}"
