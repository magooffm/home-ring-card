<p align="center"><img src="https://raw.githubusercontent.com/magooffm/orbit-remote/main/images/hero.jpg" alt="Orbit Remote: a round knob for Home Assistant"></p>

# Orbit Remote

**A round knob for Home Assistant.** The knob shows your home as a ring of floors and rooms. Turn it to choose, tap to open, and turn again to dim a light, move a blind, set the volume or the heating. It runs on a [Waveshare ESP32-S3 Knob](knob/esphome/README.md) with ESPHome; this integration keeps what is on it, sends it there whenever it wakes, keeps a copy of its scenes, and brings its editor.

**Orbit Remote was Home Ring.** Up to 1.7.3 Home Ring was a dashboard card of its own. Since 2.0 the project is the knob and its editor, packed as one integration. If you want the old card, stay on Home Ring 1.7.3 (see [Coming from Home Ring](#coming-from-home-ring)).

## The knob

Turn to choose, tap to open, tap the centre to go back. Only the knob changes values: nothing happens by brushing the screen.

<table>
<tr>
<td align="center" width="33%"><img src="https://raw.githubusercontent.com/magooffm/orbit-remote/main/images/knob-home.png" width="240" alt="Home"><br><b>Home</b><br><sub>Floors and rooms around the clock. Turn to choose a room; its temperature and what is on show at the top.</sub></td>
<td align="center" width="33%"><img src="https://raw.githubusercontent.com/magooffm/orbit-remote/main/images/knob-room.png" width="240" alt="A room"><br><b>A room</b><br><sub>Its lights, blinds, speakers and heating. Tap one to open it, tap the centre to go back.</sub></td>
<td align="center" width="33%"><img src="https://raw.githubusercontent.com/magooffm/orbit-remote/main/images/knob-brightness.png" width="240" alt="Brightness"><br><b>Brightness</b><br><sub>Turn to dim. The light follows once you stop turning; the button switches it.</sub></td>
</tr>
<tr>
<td align="center" width="33%"><img src="https://raw.githubusercontent.com/magooffm/orbit-remote/main/images/knob-warmcool.png" width="240" alt="Warm / cool"><br><b>Warm / cool</b><br><sub>Swipe for the colour temperature, in the light's own range.</sub></td>
<td align="center" width="33%"><img src="https://raw.githubusercontent.com/magooffm/orbit-remote/main/images/knob-colour.png" width="240" alt="Colour"><br><b>Colour</b><br><sub>The hue, on a ring of the colours themselves.</sub></td>
<td align="center" width="33%"><img src="https://raw.githubusercontent.com/magooffm/orbit-remote/main/images/knob-scenes.png" width="240" alt="Scenes"><br><b>Scenes</b><br><sub>Three slots per light, group or blind: save how they are now, restore them at once.</sub></td>
</tr>
<tr>
<td align="center" width="33%"><img src="https://raw.githubusercontent.com/magooffm/orbit-remote/main/images/knob-blind.png" width="240" alt="Blinds"><br><b>Blinds</b><br><sub>Position, with up, stop and down.</sub></td>
<td align="center" width="33%"><img src="https://raw.githubusercontent.com/magooffm/orbit-remote/main/images/knob-tilt.png" width="240" alt="Tilt"><br><b>Tilt</b><br><sub>For raffstores: the slats, one swipe on.</sub></td>
<td align="center" width="33%"><img src="https://raw.githubusercontent.com/magooffm/orbit-remote/main/images/knob-music.png" width="240" alt="Music"><br><b>Music</b><br><sub>Volume, with previous, play / pause and next.</sub></td>
</tr>
</table>

<p align="center"><img src="https://raw.githubusercontent.com/magooffm/orbit-remote/main/images/knob-heating.png" width="240" alt="Heating"><br><b>Heating</b><br><sub>The target temperature, with the room's own temperature below it.</sub></p>

Swipe left and right for a thing's pages. The knob sleeps on its battery when you leave it; a turn or a touch wakes it, with the screen on in under half a second. Its battery level shows on the home screen.

## The editor

Orbit Remote adds its editor to Home Assistant's sidebar: a working copy of the knob beside a list of what is on it.

![The editor: the knob on the left, what is on it on the right](https://raw.githubusercontent.com/magooffm/orbit-remote/main/images/editor.png)

*A made-up demo house. Try it in your browser: open [demo/index.html](demo/index.html).*

- **The knob, on screen.** It draws the knob as the knob does, from your live states. Turn it with the mouse wheel or the arrow keys, click a slice to open it, click the centre to go back, drag sideways (or ← →) for the pages. Turning on a value page only previews: nothing is sent to your lights, and the value goes back after three seconds.
- **Live.** Switch it on under the knob and the copy acts for real, like the knob: a value is sent once you stop turning, the buttons switch, and Restore applies a saved scene. Off each time you open the editor. Saving a scene stays on the knob, whose flash holds them.
- **Layout.** Everything on the knob, by floor and room:
  - **Rename** a floor, room or thing by clicking its name. If the knob would cut a name off, a hint shows how it would look.
  - **Reorder** by dragging the ⠿ grip: things within a room or into another, rooms within a floor or onto another, floors among themselves.
  - **+ Room**, **+ Floor**, and **×** to take something off.
  - **Not on the knob** lists every light, blind, speaker and thermostat that isn't on it yet, by its Home Assistant room, with what the knob will offer for it (dims, warm / cool, colour, position, tilt). **+** puts it in the matching room, made if needed; or drag it where you want it.
  - **Undo** (or Ctrl+Z).
  - Clicking a row takes the knob there, and the row of whatever the knob points at is highlighted.
- **Settings.**
  - The outside temperature sensor for the knob's home screen.
  - The knob's own settings: percent per knob step, how long it waits after you stop turning before it sends, when the screen dims and when it sleeps, **Never sleep** (for updates; also while the knob sleeps, it takes it when it wakes), and its three vibrations. Pick a vibration from the list and the knob plays it; **Try** plays it again.
- **Scenes.** The scenes saved on the knob, three slots per light, group or blind, each with its colours and the day it was saved. **×** clears one. Clicking a thing opens it on the knob's Scenes page.
- **Status** at the top: whether the knob is awake, its battery, and **Send now**, which sends the layout to an awake knob at once.

Changes save by themselves a moment after you make them. The knob takes them at once if it is awake, or when it next wakes. A scene cleared while the knob sleeps is cleared on it when it wakes. Changing the knob's own settings needs it awake: turn it once.

## Install

### HACS (recommended)

1. In HACS (the **Marketplace** in Home Assistant 2026.11 and later), open the **⋮** menu → **Custom repositories**.
2. Add `https://github.com/magooffm/orbit-remote` with the type **Integration**.
3. Find **Orbit Remote** and download it.
4. Restart Home Assistant.

Each version is a GitHub release, so HACS offers it as an update.

### Updates

The integration and the knob's firmware come out together, with one version number. The firmware's own version goes up only when the firmware changes.

- **The integration:** HACS offers each release as an update. Install it and restart Home Assistant.
- **The knob's firmware:** when the integration comes with newer firmware than the knob runs, Home Assistant shows a repair notice (Settings → Repairs), and the editor shows it under Settings → The knob. Turn on **Never sleep**, click **Install** on the knob in ESPHome Builder, then turn Never sleep off again. The notice goes away by itself.
- **ESPHome itself:** when ESPHome Builder updates, Home Assistant offers a firmware update for the knob; installing it rebuilds the same firmware with the new ESPHome. Each week the firmware is also built with the newest ESPHome and its beta, so a change in ESPHome that breaks the knob is found and fixed here first. The firmware needs ESPHome 2026.12 or newer, and says so if yours is older.

### By hand

Copy `custom_components/orbit_remote` into your Home Assistant's `config/custom_components/` and restart Home Assistant.

## Set up

1. **The knob:** flash it and add it to Home Assistant as described in the [knob's README](knob/esphome/README.md#set-up).
2. **The integration:** Settings → Devices & services → Add integration → **Orbit Remote**, and pick your knob. Turn the knob first: Home Assistant only lists it once it has connected.
3. **The editor** is then in the sidebar as **Orbit Remote**, for admins. Nothing to add to a dashboard. If it doesn't show up, reload the browser without its cache (Ctrl+Shift+R; in the app: Settings → Companion app → Debugging → Reset frontend cache).

The integration adds no entities of its own: the knob's settings are the ESPHome device's, and the rest is in the editor.

## Good to know

- **The editor is made for a computer:** a mouse wheel turns the knob. It works on a tablet, but there is no wheel to turn.
- **Without a saved layout** the knob shows every light, blind, speaker and thermostat that has a room and isn't hidden, by your floors. Your first change in the editor saves that as the layout.
- **Things removed from Home Assistant** drop off the knob by themselves, and stay in the layout in case they come back.
- **Where things are kept:** the layout and the scenes' copy in Home Assistant's own storage (`.storage/orbit_remote.<entry>`), so they are in your backups; the knob's settings on the knob.
- **Privacy:** the integration and the editor talk only to your own Home Assistant and your knob. Nothing is sent anywhere else, there is no tracking, and nothing is loaded from the internet.

## Coming from Home Ring

1. Install the integration (above), then flash the knob with the Orbit Remote firmware ([knob README](knob/esphome/README.md#set-up)). The knob keeps its rooms and scenes.
2. Add the integration while Home Ring's sensors are still there: it takes over the layout from `sensor.home_ring_knob_layout` and the scenes' copy from `sensor.home_ring_knob_scenes`.
3. Then remove what Home Ring needed: the Home Ring card in HACS (and its resource under Settings → Dashboards → Resources, if it is still there), the script `script.home_ring_knob_rooms`, the two template sensors, and the helper `input_boolean.home_ring_knob_stay_awake`. Remove the card from your dashboard: the editor is in the sidebar now.

## Licence

MIT. See [LICENSE](LICENSE).

Orbit Remote started as Home Ring, from [anchorapp100/home-ring-card](https://github.com/anchorapp100/home-ring-card) and has since gone its own way.
