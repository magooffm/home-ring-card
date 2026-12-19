# Home Ring knob: hardware test build

The first step of running Home Ring on the Waveshare **ESP32-S3-Knob-Touch-LCD-1.8**. This build is not the ring yet. It checks that ESPHome drives the screen, touch, knob and vibration motor. It also measures how fast the knob is usable after waking from deep sleep on battery, which decides whether the ring stays on ESPHome.

Pins come from [KrX3D/WaveShare-Knob-Esp32S3](https://github.com/KrX3D/WaveShare-Knob-Esp32S3). Two components are not part of ESPHome:
- [components/knob_encoder](components/knob_encoder), ours. The knob pulls pin A low once per click clockwise and pin B once per click anticlockwise, which ESPHome's own rotary encoder can't read. It checks both pins every millisecond and counts a click after 3 ms low in a row, so no click is lost while the screen redraws, and the microsecond flickers each click causes on the other pin are ignored.
- [RAR/esphome-drv2605](https://github.com/RAR/esphome-drv2605) for the vibration motor, pinned to a commit.

Keep the `components` folder next to the YAML: the ESPHome dashboard needs it there too.

**The ring itself** is [home-ring-knob.yaml](home-ring-knob.yaml), with [components/home_ring](components/home_ring). It uses the same hardware setup and secrets (without `knob_test_light`) and the room list script from step 6 below.
- Turn to choose, tap a slice to open it, tap the centre to go back. Only the knob changes values; on a light, swipe left or right for Warm / cool and Colour.
- What shows: put the label **Home Ring** on the things you want. With no label anywhere, everything shows. A Home Assistant light group opens into its own lights from a button on its screen.
- Each room slice shows its name and dots for lights on (yellow), music playing (green) and heating on (orange).
- Blinds whose slats tilt (raffstores) have a Tilt page, one swipe left of Position.
- Lights, light groups and blinds have a Scenes page, one swipe right of Brightness (or Position): three slots kept on the knob. Save stores how the lights are now (a second tap replaces a saved slot), Restore sets them all at once with Home Assistant's `scene.apply`. With the scenes sensor (setup step 7) Home Assistant keeps a copy, and a knob whose flash was erased gets its scenes back when it connects.
- The centre of the home ring shows the time, the date, the outside temperature (set `outside` in the script) and the knob's battery, red below 10 %.
- The `test_turn` action turns the ring as the knob would, for trying things out from Home Assistant.
- The knob follows every thing in the list live. Home Assistant takes that list when it connects, so when the room list gains new things, the knob restarts once by itself.

The screen uses ESPHome's built-in `JC3636W518V2` model, so it needs **ESPHome 2026.12 or newer**.

## Set up

1. **In Home Assistant**, create a toggle helper called `Home Ring Knob Stay Awake` (Settings → Devices & services → Helpers → Toggle). Its entity id is `input_boolean.home_ring_knob_stay_awake`. While it is on, the knob never sleeps, so you can update it over Wi-Fi.
2. **In the ESPHome dashboard**, create a new device and paste in [home-ring-knob-test.yaml](home-ring-knob-test.yaml). Add these to your secrets: `wifi_ssid`, `wifi_password`, `knob_api_key` (a 32-byte base64 key, which also encrypts updates over Wi-Fi), the knob's fixed address as `knob_ip`, `knob_gateway` and `knob_dns`, and `knob_test_light`: one of your dimmable lights.
3. **For the fixed IP**, use an address your router won't hand out to anything else.
4. **First flash over USB-C.** Hold BOOT while plugging in. If the computer doesn't see the board, turn the USB-C plug over: the plug's orientation decides which of the two chips it reaches.
5. **Adopt the knob in Home Assistant.** On the ESPHome device in Home Assistant, open **Configure** and turn on **Allow the device to perform Home Assistant actions**. Without it the knob can't switch the light.
6. **Add the room list script.** In Home Assistant, go to Settings → Scripts → Add script → ⋮ → Edit in YAML, paste [home_ring_knob_rooms.yaml](../home-assistant/home_ring_knob_rooms.yaml) and save. Check that its entity id is `script.home_ring_knob_rooms`. The knob runs it each time it connects. The script sends back the floors and rooms with their lights, blinds, speakers and heating. The knob saves the list in flash, so after waking it has the rooms within about a second. The test screen shows a count above the level, such as "4 floors, 13 rooms, 108 things".
7. **Add the scenes sensor (optional, recommended).** Paste [home_ring_knob_scenes.yaml](../home-assistant/home_ring_knob_scenes.yaml) into `configuration.yaml` (or a package) and restart Home Assistant. It keeps a copy of the knob's scenes, so they survive a full erase of the knob. If you already have a `template:` section, add the block under it.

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
