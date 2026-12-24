# madpico

A [NomadNet](https://github.com/markqvist/NomadNet) compatible page node for the
**Raspberry Pi Pico 2 W**. It serves micron pages over the
[Reticulum](https://reticulum.network/) network straight from the
microcontroller: no Linux, no Python, just an RP2350 with 520 KB of RAM.

It is built on [microReticulum](https://github.com/attermann/microReticulum),
a C++ port of Reticulum, and the
[arduino-pico](https://github.com/earlephilhower/arduino-pico) core. Think of it
as a tiny [rns-page-node](https://github.com/Quad4-Software/rns-page-node) for
static pages.

> **Hosted setup & editor:** <https://nebocamin.github.io/madpico/> — flash a
> new Pico 2 W with your WiFi settings, then write pages and sync them to the
> node, all from one browser tab (see [Web app](#web-app-setup--editor)).
>
> **New to Reticulum?** [Reticulum, explained with dots and lines](https://nebocamin.github.io/reticulum-explained/)
> is a playful introduction in English and German — madpico plays along in
> its game.

## Features

- NomadNet compatible: announces as `nomadnetwork.node`, serves `/page/*.mu`
  to the NomadNet browser and other Python RNS clients
- Pages are stored in flash (LittleFS) and managed over USB with
  `tools/madpico.py`, without touching the node identity
- Built-in dynamic page `/page/status.mu` (uptime, memory, links, temperature)
- TCP client interface, wire compatible with rnsd's `TCPServerInterface`
  (connect to your own rnsd or a public transport node); optional UDP
  broadcast interface
- Persistent node identity, keys generated from the RP2350 hardware TRNG
- Automatic WiFi and TCP reconnect, fallback WiFi networks
- Optional USB networking: the Pico appears as a USB network adapter and uses
  the laptop's connection (handy on a train)
- Browser setup & writing app: writes WiFi credentials into the firmware
  before flashing, then edits pages in Markdown, Gemtext or Micron and syncs
  them over USB, so recipients only need a Chromium-based browser and a USB
  cable
- Link limit and idle timeout, so crawlers on public networks can't exhaust
  the RAM

## Measured performance

Pico 2 W connected via WiFi to a public transport node, client on the
internet using Python RNS:

| | |
|---|---|
| Link establishment | ~120-150 ms |
| Small page (single packet) | 20-45 ms |
| 1.2 KB page (resource, 3 parts) | 40-90 ms |
| 15 KB page (resource) | ~400 ms |
| Free heap with 16 active links | ~316 KB of 445 KB |
| Firmware size | ~590 KB flash, 79 KB static RAM |

Over a direct TCP connection in the LAN, 50 out of 50 requests succeeded with
an average of 20 ms for a small page.

## Hardware

- Raspberry Pi Pico 2 W (RP2350 + CYW43439). The Pico W (RP2040) is untested.
- 2.4 GHz WiFi only (CYW43439 limitation). The PCB antenna is weaker than a
  laptop's; if the Pico can't find your network, move it closer to the AP.

## Getting started

1. Install [PlatformIO Core](https://docs.platformio.org/en/latest/core/installation/index.html),
   e.g. `pipx install platformio`.
2. Create your local settings:
   ```sh
   cp src/secrets.h.example src/secrets.h
   $EDITOR src/secrets.h   # WiFi networks, TCP target, optional node name
   ```
3. Build: `pio run`
4. Flash:
   - first time: hold BOOTSEL while plugging in the Pico, then copy
     `.pio/build/pico2w/firmware.uf2` to the `RP2350` drive
   - afterwards: `tools/flash.sh` (uses the 1200 baud reset, no button needed)
5. Watch the log: `pio device monitor` or `tools/monitor.py --time 60`

On first boot the node creates its identity and two default pages
(`index.mu`, `about.mu`) and prints its address:

```
[rns] Node "madpico" running, address 0123456789abcdef0123456789abcdef
```

6. Store the announce stamp (once per node identity):
   `tools/madpico.py stamp`. Without it, nodes on RNS 1.6.2 or later ignore
   the node's announces (see [Announce stamp](#announce-stamp-rns-162)).

## Web app: setup & editor

`web/` is a static single-page app written for people who may meet Reticulum
and self-hosting for the first time: plain language (German or English), a
light theme with an automatic or manual dark mode, and three tabs:

1. **Set up** — a three-step guide (WiFi, entry point into the network,
   install) that flashes a ready-configured firmware from a WebUSB browser.
   WiFi credentials, TCP target and node name are patched into a reserved
   256-byte flash page of the UF2 before writing, so there is no second
   configuration step.
2. **Write pages** — a page editor that talks to the running node over
   WebSerial using the same `!put`/`!get`/`!ls`/`!rm` protocol as
   `tools/madpico.py`. Saving uploads the `.mu` file to LittleFS immediately,
   no reboot needed. It shows the node's address (the destination hash at the
   start of the `!stampinfo` material) and its free storage.
3. **Help** — Reticulum in a nutshell, adapted from
   [Reticulum, explained](https://github.com/nebocamin/reticulum-explained)
   (the idea in one breath, four short chapters, what's special, a layer cake
   showing where madpico sits, a glossary, and buttons to the interactive
   explainer and game in the page's language); then how to view your page
   (with a ready-to-paste client config for the chosen entry point), entry
   points, the announce stamp, privacy and per-OS troubleshooting. Small "what
   is this?" links in the setup and editor lead to the matching explanation.

**Published at <https://nebocamin.github.io/madpico/>** by
`.github/workflows/pages.yml` on every push to `main` (enable *Settings → Pages
→ Source: GitHub Actions* once). The workflow builds `pico2w-web` first, so
`web/firmware.uf2` is generated in CI and never committed. To run it locally
or host it yourself:

```sh
python3 tools/build_flash_page.py   # builds pico2w-web, copies UF2 into web/
python3 -m http.server --directory web --bind 127.0.0.1 8000
```

Open `http://localhost:8000` in a Chromium-based browser. For other people,
upload the whole `web/` directory to any HTTPS host. The `pico2w-web` build ignores local
`src/secrets.h`, so no private credentials end up in the distributed image.
The settings in flash override the build-time values; normal builds without a
patched page behave as before.

### Flashing

1. Enter the WiFi name and password (2.4 GHz only).
2. Choose an entry point: the page links to
   [directory.rns.recipes](https://directory.rns.recipes/) and
   [rmap.world](https://rmap.world/) instead of hard-coding a public node (as
   the Reticulum manual recommends) and suggests picking one nearby. Pasting
   `host:port` or a copied interface config (`target_host`/`remote` +
   `target_port`) fills in address and port. A snippet for connecting to your
   own rnsd is included. Then pick a node name.
3. Put the Pico 2 W into BOOTSEL mode (hold BOOTSEL while plugging in), or
   click "restart it into install mode" while madpico (or any arduino-pico
   firmware with USB serial) is running. That does the usual 1200-baud touch
   over WebSerial; an open Write pages connection is closed first.
4. Click "Install madpico", select the `RP2350 Boot` device and follow the
   progress (connect → install → verify → restart → finish). Once the node
   boots, the page computes the announce stamp over USB serial and stores it —
   if the browser has no serial permission yet, this happens when you connect
   under Write pages, or via "Check announce stamp" (under "Other ways &
   extras", which also has the configured UF2 download). It ends with a success
   panel showing the node's address and a button to write the first page.

The form is checked before installing (missing or too long values are marked
inline), and everything except the password is remembered in `localStorage`.
Flashing only overwrites the firmware sectors: the node identity and pages in
LittleFS are kept. WebUSB and WebSerial require HTTPS or localhost.

#### Browsers and operating systems

The web app needs a Chromium-based desktop browser (e.g. Chromium, Brave,
Opera, Chrome). Firefox and Safari have neither WebUSB nor WebSerial: there
only the UF2 download works, and the stamp has to be set with
`tools/madpico.py stamp` afterwards.

| | Linux | macOS | Windows 10/11 |
|---|---|---|---|
| Flashing (WebUSB) | udev rule, see below | no driver needed | no driver needed: the RP2350 bootloader requests WinUSB itself |
| Serial: sync, stamp, reboot button | user in `dialout` (Arch: `uucp`) | no driver needed | built-in `usbser` driver |
| UF2 fallback | copy to the `RP2350` drive | copy in Finder | copy in Explorer |

The app is developed and tested on Linux. macOS and Windows use the same
browser APIs and need no extra setup, but are less tested. On Windows, WebUSB
only works with WinUSB: if Zadig was once used to install libusbK or
libusb-win32 for `RP2350 Boot (Interface 1)`, switch it back to WinUSB (or
remove the device in Device Manager and reconnect). On every OS, only one
program can hold the serial port: close serial monitors, Thonny or other
browser tabs connected to the Pico.

On Linux, `USBDevice.open()` fails with `Access denied` unless the user can
write to the RP2350 bootloader device (`2e8a:000f`). Install the usual picotool
udev rule once:

```sh
echo 'SUBSYSTEM=="usb", ATTR{idVendor}=="2e8a", TAG+="uaccess", GROUP="plugdev", MODE="0660"' \
  | sudo tee /etc/udev/rules.d/60-picotool.rules
sudo udevadm control --reload-rules && sudo udevadm trigger
```

`TAG+="uaccess"` grants the logged-in user access on distributions without a
`plugdev` group (Fedora, Arch). Then unplug and reconnect the Pico (and reload
the browser tab). Chromium installed as a snap (Ubuntu's default) also needs
`sudo snap connect chromium:raw-usb` once (covers WebUSB and the serial port),
then a browser restart. Make sure no other tool (`picotool`, a serial terminal) holds
the device open. Without sudo, use **Download install file** and copy
`madpico-configured.uf2` onto the `RP2350` USB drive that appears in BOOTSEL
mode — no WebUSB needed.

> The credentials are stored unencrypted in the firmware flash. Anyone with
> physical USB access can read them back with `picotool` or a WebUSB reader.
> Use a dedicated network if that matters.

### Writing pages: Markdown, Gemtext and Micron

The editor has a **Markdown | Gemtext | Micron** switch (Markdown is the
default and recommended for beginners; a cheat sheet below the editor follows
the selected format). Clicking a mode **converts the current editor text into
that format** (`web/textconv.js`, e.g. `>Heading` ↔ `# Heading`,
`` `[Label`:/page/x.mu] `` ↔ `[Label](x.md)` ↔ `=> x.gmi Label`, ` • item` ↔
`- item` ↔ `* item`), so you can keep typing in whichever syntax you prefer.
"↶ Undo conversion" reverts the last switch. A first visit starts with a small,
publishable start page (`index`).

On save, every mode uploads Micron (`.mu`) to the Pico:

- **Markdown**: converted via `web/md2mu.js` (headings, bold/italic, inline
  code, lists, quotes, code blocks, links; local `.md` links become
  `:/page/*.mu`).
- **Gemtext** (Gemini): converted via `web/textconv.js`, mirroring
  `backup/gmi2mu.py` (`=> 01-foo.gmi` becomes `` `[...`:/page/01-foo.mu] ``).
- **Micron**: uploaded **verbatim (1:1)** — no escaping, no conversion, no
  added newline. Use it for existing `.mu` pages or hand-written Micron markup.

Clicking a page in the list opens your local draft of it if there is one,
otherwise it loads the `.mu` file from the Pico and switches to Micron mode so
existing Micron code is not mangled ("More → Load version from Pico" fetches it
explicitly). Per-page drafts are kept in `localStorage`; nothing is sent to the
hosting server. **Focus** hides everything but the editor (Esc leaves it), and
`Ctrl/Cmd+S` saves to the Pico. Without a connection, saving keeps the draft and
points to the connect button. The **DE | EN** switch in the header translates
the whole interface (first visit follows the browser language, the choice is
saved in `localStorage`; `?lang=en` forces English). WebSerial needs HTTPS or
localhost (Chromium-based browsers).

The flasher uses the MIT-licensed
[pico⚡flash](https://github.com/piersfinlayson/picoflash) PICOBOOT library,
vendored in `web/vendor/picoflash/`. Test the UF2 patcher with
`node tools/test_web_flasher.js`; `node tools/test_serial_flow.mjs` runs the
reboot button and the announce-stamp flow against a simulated node.

## Configuration

All options live in `src/secrets.h` (git-ignored); defaults are in
`src/config.h`.

| Option | Default | Description |
|---|---|---|
| `WIFI_NETWORKS` | - | `{ {"ssid", "password"}, ... }`, tried in order |
| `TCP_TARGET_HOST` / `TCP_TARGET_PORT` | - / 4242 | TCPServerInterface to connect to |
| `NODE_NAME` | `madpico` | name shown in NomadNet |
| `USE_TCP` / `USE_UDP` | 1 / 0 | enable interfaces |
| `USE_USB_NET` | 0 | uplink via USB networking instead of WiFi (set by the `pico2w-usbnet` environment) |
| `UDP_PORT` | 4242 | UDP broadcast port |
| `ANNOUNCE_INTERVAL_MS` | 6 h | periodic announce (plus one after every TCP connect) |
| `NTP_SERVER_1` / `NTP_SERVER_2` | `pool.ntp.org` / `time.cloudflare.com` | time source (required, see below) |
| `STATUS_SHOW_NETWORK` | 0 | show SSID and local IP on the status page |
| `MAX_PAGE_SIZE` | 16 KB | largest page served / accepted for upload |
| `MAX_ACTIVE_LINKS` | 16 | links beyond this close the longest idle ones |
| `LINK_IDLE_TIMEOUT_S` | 300 | close links without data (keepalives don't count) |
| `WATCHDOG_TIMEOUT_MS` | 8000 | reboot if the main loop hangs |

### rnsd side

To let the Pico connect to your own rnsd, add a TCP server interface to
`~/.reticulum/config`:

```ini
  [[madpico TCP Server]]
    type = TCPServerInterface
    enabled = yes
    listen_ip = 0.0.0.0
    listen_port = 4242
```

Alternatively point `TCP_TARGET_HOST` at a public transport node to make the
node reachable from the whole network.

For the optional UDP interface (`USE_UDP 1`), use a matching `UDPInterface`
with `forward_ip` set to your subnet's broadcast address. Note that WiFi
broadcasts are not acknowledged on the radio layer, so occasional packet loss
is expected; TCP is more reliable.

## USB networking

Instead of WiFi, the Pico can use the network connection of the computer it
is plugged into. It then appears as a USB network adapter (CDC-NCM) next to
the serial console, so `tools/madpico.py` keeps working. The TCP interface,
NTP and everything else run unchanged over USB.

Build and flash the USB variant:

```sh
pio run -e pico2w-usbnet
ENV=pico2w-usbnet tools/flash.sh
```

The host has to provide DHCP and NAT for the adapter. With NetworkManager
(Linux), find the new interface (`ip link`, named `enx<mac>`) and share your
connection with it:

```sh
nmcli con add type ethernet con-name madpico-usb ifname enx<mac> \
    ipv4.method shared ipv6.method disabled connection.autoconnect-priority 50
nmcli con up madpico-usb
```

The Pico gets an address in 10.42.0.0/24 and reaches the internet through the
host, whatever the host is connected to. In testing, the interface name stayed
the same across reboots, and the shared connection survived the host switching
WiFi networks. Latency between host and Pico is about 3 ms.

Windows (Internet Connection Sharing) and macOS (Internet Sharing) support
CDC-NCM as well, but this is untested. Android phones are unlikely to work:
the phone would have to share its connection *to* a USB Ethernet adapter,
which only some devices support.

## Managing pages

`tools/madpico.py` talks to the node over USB serial (requires `pyserial`).
Paths are relative to the pages directory, so `sub/page.mu` is served as
`/page/sub/page.mu`. Changes take effect immediately, no reboot needed.

```sh
tools/madpico.py ls                        # list pages with size and CRC
tools/madpico.py get index.mu              # download
tools/madpico.py put mypage.mu             # upload as /page/mypage.mu
tools/madpico.py put local.mu sub/x.mu     # upload as /page/sub/x.mu
tools/madpico.py rm mypage.mu              # delete
tools/madpico.py sync ./pages --delete     # mirror a directory (only changed files)
tools/madpico.py df                        # flash usage
```

Use `--port` or `$MADPICO_PORT` if the Pico is not `/dev/ttyACM0`.
Transfers are verified with CRC-32. `/page/status.mu` is built in and can't be
replaced.

> Don't use `pio run -t uploadfs`: it overwrites the whole filesystem,
> including the node identity, which gives the node a new address.

### Serial console

Single characters typed into the serial console:

| Key | Action |
|---|---|
| `a` | announce now (use sparingly, see below) |
| `s` | print status (heap, links, connections) |
| `w` | scan WiFi networks |
| `c` | reconnect WiFi |
| `r` | rewrite the default pages and reboot |

LED: on = online, slow blink = uplink ok but TCP disconnected, fast blink = no
uplink. `w` and `c` are not available in the USB networking build.

### Announces and rate limits

Transport nodes rate-limit announces per destination (typically about one
per hour). A node that announces too often has its announces silently
dropped for a while: they are no longer rebroadcast, so it doesn't show up
in other people's NomadNet announce lists. Path requests still work, so the
node stays reachable by address (`<address>:/page/index.mu`).

madpico announces every 6 hours and after every TCP (re)connect. The
announce after a reconnect is required: a transport node forgets the path
when the old connection goes away. Even when the node is rate-limited, the
announce still updates the transport node's routing data, it just isn't
rebroadcast. Note that a transport node does not create a *new* path entry
from a rate-limited announce, so many reboots in a short time (e.g. while
developing) can make the node unreachable until the penalty expires. Avoid
pressing `a` repeatedly.

### Announce stamp (RNS 1.6.2+)

Since RNS 1.6.2, nodes drop announces that don't carry a proof-of-work
stamp. microReticulum doesn't make stamps yet, so madpico takes a shortcut:
the stamp only depends on the node identity, so it is computed once on a
PC and stored on the Pico (`/announce_stamp` in LittleFS). Both the web app
(`web/stamp.js`, Web Workers, no install needed) and the CLI do this:

```sh
tools/madpico.py stamp            # a few seconds on a desktop CPU, all cores
tools/madpico.py stamp --force    # compute a new one anyway
```

In the browser, the stamp is computed automatically right after flashing (or on
connect) via `!stampinfo` / `!stamp <hex>`; the "Check announce stamp" button
(under "Other ways & extras") repeats it on demand, also for a UF2-flashed node.

The Pico checks the stamp at boot (one SHA-256) and appends it to every
announce, including the ones answering path requests. If Python RNS 1.6.2+
is installed, the tool also cross-checks the stamp with it. It announces a
link cost of 0, so clients open links without proof-of-work and the Pico
doesn't have to check link request stamps. The boot log, `s` and
`/page/status.mu` show the stamp state.

A new identity (e.g. a wiped flash) needs a new stamp. Path requests sent
by the Pico itself stay unstamped; as a page server it doesn't need them.

## Testing

`tools/fetch_page.py` fetches pages with Python RNS, using a separate
Reticulum config directory so your own setup is not affected:

```sh
tools/fetch_page.py --config /path/to/test-config --hash <node address> \
    --path /page/index.mu --path /page/status.mu
```

## Implementation notes

Things found while porting, which may be useful for others using
microReticulum on the RP2350:

- **RNG seeding:** the Crypto library has no hardware entropy source for
  RP2xxx, so the RNG starts from the same state on every boot and every
  device would generate the same keys. `src/PicoEntropy.h` feeds the RP2350
  TRNG into the RNG as a noise source.
- **Clock:** without an RTC, microReticulum's time is "milliseconds since
  boot + persisted offset", i.e. 1970, and it jumps back by up to 10 minutes
  after a reboot because the offset is only persisted every 10 minutes.
  Announces carry this time as emission timestamp, and Python RNS only
  accepts an announce for a known destination if it is newer than the last
  one, so announces after a reboot were silently dropped. madpico sets the
  clock from NTP before the first announce.
- **Global `RNS::Reticulum`:** its default constructor logs via `Serial`.
  Created as a global object it runs before arduino-pico has initialised USB
  and the board hangs before `setup()`. It is created in `setup()` instead.
- **Persistence without transport mode:** the flash-backed path, identity and
  packet hash stores are only initialised (and capped) when transport mode is
  enabled. On a plain endpoint every insert fails, including duplicate
  detection. madpico keeps these tables in RAM (`RNS_PERSIST_*=0`) and sets
  the caps itself.
- **Link MTU:** over TCP, Python RNS signals a link MTU of 262144.
  microReticulum stores it as `uint16_t`, which happens to truncate to 0 and
  fall back to 500, so it works, but by accident.
- **Log level:** DEBUG/TRACE logs print private keys; the build caps the log
  level at VERBOSE so they aren't compiled in.
- **arduino-pico WiFi:** calling `WiFi.mode()` makes `WiFi.begin()` return
  immediately instead of waiting for the connection. The first join right
  after a cold boot also fails regularly, so startup retries several rounds.
- **LittleFS adapter:** microStore's LittleFS adapter targets the ESP32 API;
  `src/PicoLittleFS.h` implements it for arduino-pico.

## Limitations

- Static pages only (plus built-in dynamic pages in C++); no executable
  scripts like NomadNet or rns-page-node
- Pages up to 16 KB, no bz2 compression for resources
- No file downloads (`/file/...`) and no LXMF messaging
- Not a transport node

## License

Apache License 2.0, see [LICENSE](LICENSE).

The Reticulum introduction in the web app's Help tab is adapted, by the same
author, from [Reticulum, explained](https://github.com/nebocamin/reticulum-explained).

The request handling is based on the nomadnet example of
[microReticulum](https://github.com/attermann/microReticulum) by Chad
Attermann (Apache-2.0). Dependencies (fetched by PlatformIO, not included):
microReticulum and microStore (Apache-2.0), Crypto (MIT), ArduinoJson (MIT),
MsgPack (MIT), arduino-pico (LGPL-2.1).
