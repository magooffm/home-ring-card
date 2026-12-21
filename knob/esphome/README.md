# Orbit Remote: the knob's firmware

The firmware for the Waveshare **ESP32-S3-Knob-Touch-LCD-1.8**, a round 360 × 360 touch screen in a knob with a vibration motor and a battery. It runs on ESPHome and gets everything it shows from Home Assistant's Orbit Remote integration.

- Turn to choose, tap a slice to open it, tap the centre to go back. Only the knob changes values; on a light, swipe left or right for Warm / cool and Colour.
- What shows is what you set in the [Orbit Remote editor](../../README.md). A Home Assistant light group opens into its own lights from a button on its screen; a room with one thing opens it directly.
- The home ring shows the floors and rooms, with dots for lights on (yellow), music playing (green) and heating on (orange).
- Blinds whose slats tilt (raffstores) have a Tilt page, one swipe left of Position.
- Lights, light groups and blinds have a Scenes page, one swipe right of Brightness (or Position): three slots kept on the knob. Save stores how the lights are now (a second tap replaces a saved slot), Restore sets them all at once with Home Assistant's `scene.apply`. The integration keeps a copy, so a knob whose flash was erased gets its scenes back when it connects.
- The centre of the home ring shows the time, the date, the outside temperature (picked in the editor) and the knob's battery, red below 10 %.
- Its settings are numbers in Home Assistant, also in the editor's Settings tab: percent per knob step, the wait before sending, when the screen dims and when the knob sleeps, and the three vibrations. The **Awake** sensor is on while the knob is awake.
- The knob follows every thing in its list live, and sends a change once you stop turning.

Two components are not part of ESPHome:
- [components/knob_encoder](components/knob_encoder), ours. The knob pulls pin A low once per click clockwise and pin B once per click anticlockwise, which ESPHome's own rotary encoder can't read. It checks both pins every millisecond and counts a click after 3 ms low in a row, so no click is lost while the screen redraws, and the microsecond flickers each click causes on the other pin are ignored.
- [RAR/esphome-drv2605](https://github.com/RAR/esphome-drv2605) for the vibration motor, pinned to a commit.

Pins come from [KrX3D/WaveShare-Knob-Esp32S3](https://github.com/KrX3D/WaveShare-Knob-Esp32S3). The screen uses ESPHome's built-in `JC3636W518V2` model, so it needs **ESPHome 2026.12 or newer**.

## Set up

1. **Install the Orbit Remote integration** in Home Assistant first (see the [main README](../../README.md#install)), so the knob has someone to ask for its rooms. You add the knob to it in step 6.
2. **In ESPHome Builder**, create a new device (New device, Skip, name it `orbit-remote`) and replace its YAML with [orbit-remote-device.yaml](orbit-remote-device.yaml). Everything that is yours is in that file: Wi-Fi, the knob's fixed address and the API key (which also protects updates over Wi-Fi). Write the values straight in, or keep them in Builder's Secrets under the names the file uses. The firmware itself comes from this repository as a package, and holds no settings of yours.
3. **For the fixed IP**, use an address your router won't hand out to anything else. Waking from deep sleep is quick only with one: asking the router for an address took seconds. Leave the `manual_ip` block out to use DHCP instead.
4. **First flash over USB-C.** Hold BOOT while plugging in. If the computer doesn't see the board, turn the USB-C plug over: the plug's orientation decides which of the two chips it reaches.
5. **Adopt the knob in Home Assistant.** On the ESPHome device in Home Assistant, open **Configure** and turn on **Allow the device to perform Home Assistant actions**. Without it the knob can't switch your lights or ask for its rooms.
6. **Add the knob to the integration:** Settings → Devices & services → Add integration → **Orbit Remote**, and pick the knob (turn it first, so it is awake). From then on it gets its rooms each time it wakes. **Never sleep** in the editor's Settings keeps it awake, so you can update it over Wi-Fi.

Later updates: turn on Never sleep (the knob takes it when it next wakes, so turn it once), then **Install** in ESPHome Builder. Turn Never sleep off afterwards. Home Assistant tells you when to: a repair notice appears when the Orbit Remote integration comes with newer firmware than the knob runs (it reads the knob's version, which the device page shows as "Firmware: 2.1.0 (ESPHome …)", by Waveshare, ESP32-S3-Knob-Touch-LCD). See [Updates](../../README.md#updates).

**Building from this folder** (to change the firmware): [orbit-remote.yaml](orbit-remote.yaml) is the firmware, with [components/orbit_remote](components/orbit_remote). Copy [orbit-remote-device.yaml](orbit-remote-device.yaml) to `orbit-remote-local.yaml` (gitignored), replace its package with `orbit_remote: !include orbit-remote.yaml`, keep a `secrets.yaml` next to it, and `esphome run orbit-remote-local.yaml`.

**A knob that was called Home Ring before:** flashing it under the new name keeps its rooms and scenes. Home Assistant keeps its old entity ids (`home_ring_knob_…`); the integration finds the knob anyway. To rename them, rename the device in Home Assistant and let it rename the entities too.

# The hardware test build

[orbit-remote-test.yaml](orbit-remote-test.yaml) was the first step: it checked that ESPHome drives the screen, touch, knob and vibration motor, and measured how fast the knob is usable after waking from deep sleep on battery, which decided that it stays on ESPHome. It needs the same secrets plus `knob_test_light`, one of your dimmable lights.

## What to check

The test screen shows a brightness arc and three coloured rings at the edge.

| Check | How | Good result |
|---|---|---|
| Edge | Look at the red (178 px), amber (170 px) and green (160 px) rings | Note the outermost ring you can still see completely. That sets the Home Ring's outer edge |
| Knob | Turn slowly, then fast | 2 % per step when slow, up to 4 times that when fast; no missed or doubled steps |
| Vibration | Turn; turn past 0 or 100 % | A light tick per step, a firmer bump at the ends |
| Light | Turn, then let go while watching your test light | The arc dims while you turn; half a second after you let go it turns full amber and the light takes the value, once |
| Touch | Tap anywhere | Coordinates shown, the light toggles, a click is felt |
| Dim and sleep | Leave it alone | Dims after 20 s, sleeps 40 s later (the stay-awake helper must be off) |
| Wake | Turn the knob or touch the screen | Wakes and shows "Woke by knob" or "Woke by touch" with three times |

Without reflashing, Home Assistant can change:
- **Percent per knob step** (1–10, start 2): how far one step moves when turning slowly.
- **Send after the knob rests** (200–2000 ms, start 500): how long the knob waits after your last step before sending the value.
- The three vibrations (step, end stop, tap), each one of the DRV2605's 123 built-in effects.

## Wake times: the number that matters

After each wake the screen shows, and Home Assistant records:

- **Screen**: wake until the screen is on.
- **Wi-Fi**: wake until Wi-Fi is connected.
- **HA**: wake until Home Assistant is connected and the knob can switch things. This is the important one.

Wake it 5–10 times, by knob and by touch, and look at **Wake to Home Assistant** in its history. About 2 s or less is fine for the ring on ESPHome. Much longer, and we either keep Wi-Fi connected with the screen off (instant, but the battery lasts days, not weeks) or move to our own firmware.

## Also worth noting

- **Battery:** the voltage is shown and sent to Home Assistant. If you can, measure how long a full charge lasts while it mostly sleeps.
- **Screen while asleep:** if the screen glows or the battery drains noticeably overnight, tell me; the backlight pin is held low during sleep, but the panel itself has no sleep command yet.
- **Updating later:** turn the stay-awake helper on, wake the knob once, then install as usual.

## What the test showed

Measured on the board, December 2026. These decide how the ring is built.

**Screen**
- The whole 360 × 360 screen is visible: a ring 178 px from the centre is not hidden by the bezel.

**Knob**
- It is not a quadrature encoder. Each click pulls one pin low: A clockwise, B anticlockwise. A click holds its pin low for 9–220 ms, about 9–20 ms when turning fast.
- Every click makes the *other* pin flicker for 0–10 µs, and the clicked pin chatters for up to 0.23 ms as the contact closes.
- What failed:
  - ESPHome's `rotary_encoder` can't read separate per-direction pins at all.
  - Polling in the main loop, as KrX3D's component does, misses clicks: the loop runs only every 16 ms or more while the screen draws.
  - Counting interrupt edges counted the flickers as clicks the other way (the value jumped back and forth), and lost clicks when chatter made the pin look high.
- What works: `knob_encoder` samples both pins every 1 ms and counts a click after 3 ms low in a row, plus a 40 ms lockout on reversals. Every click counts, in both directions.
- Speed-up: 2 % per click when turning slowly, then 4, 6 and 8 % per click as you turn faster (above about 7, 14 and 25 clicks a second).

**Sending to the light**
- Streaming values while turning, even one per second, floods a Zigbee group. Group commands are broadcasts, and Zigbee allows only a few per second, so the coordinator queues them and the light keeps changing for 10 s or more after you stop.
- The best setting found: send **once, 500 ms after the last click**, with the arc dimmed while a value waits. While a value waits, and for 4 s after sending, the knob ignores the brightness Home Assistant reports, because a fading group reports old values for a while.
- A tap only switches the light.

**Waking**
- Waking from deep sleep is fast enough for the ring on ESPHome once the knob has a **fixed IP**. Without one, waiting for the router's DHCP made Wi-Fi alone take several seconds.
- The screen is on about 0.3–0.4 s after a wake. The rest is Wi-Fi and Home Assistant reconnecting.
- Wake sources that work: any knob click or touch, via ext1 on GPIO 7, 8 and 9 (any low).
- Changing the knob's IP: Home Assistant finds it again within a minute.
