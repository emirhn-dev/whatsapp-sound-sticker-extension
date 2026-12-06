<p align="center"><img src="icons/128.png" width="96" alt="Orvian SoundSticker logo"></p>
<h1 align="center">Orvian SoundSticker</h1>
<p align="center">Create and edit sound stickers for WhatsApp Web, directly in your browser.</p>
<p align="center">
  <img alt="Version 1.0" src="https://img.shields.io/badge/version-1.0-229e75">
  <img alt="Manifest V3" src="https://img.shields.io/badge/Manifest-V3-4285f4">
  <img alt="License MIT" src="https://img.shields.io/badge/license-MIT-blue">
  <img alt="Experimental" src="https://img.shields.io/badge/status-experimental-orange">
</p>
<p align="center"><a href="README.tr.md">Türkçe</a> · <a href="https://orviandev.com/">Website</a> · <a href="https://github.com/svorssy/whatsapp-sound-sticker/releases">Releases</a> · <a href="https://github.com/svorssy/whatsapp-sound-sticker/issues">Issues</a></p>

## Overview

Orvian SoundSticker is an open-source, Manifest V3 extension for preparing images, GIFs and videos with audio and attempting to send them as sound stickers through WhatsApp Web. It works inside the WhatsApp Web page using the account you already have open; it does not ask for a separate account, API key or Orvian login. Media preparation runs in the browser.

> [!IMPORTANT]
> Version 1.0 is the first public release; the WhatsApp sending integration remains experimental. Sending uses undocumented WhatsApp Web interfaces and can fail (including ACK -1). Server acceptance and sound playback depend on WhatsApp's current client, account and browser. Successful live sending has not been independently verified for this release. This repository contains the desktop browser extension only.

## Features

- 512 × 512 sticker canvas with a looping video preview, drag positioning, zoom and reset.
- Image, GIF and video inputs, subject to browser decoding support.
- Video's original audio, separate audio files or optional microphone recording.
- Waveform selection, audio trimming, volume, captions and pack/author metadata.
- Animated WebP output targeting 30 FPS and Ogg/Opus mono audio at 48 kHz.
- Persistent in-page editor that remains open when clicking elsewhere or switching tabs; page reloads reset edits.
- One-click send to the selected chat, progress indicator and duplicate-click protection.
- Automatic panel hiding only after a positive server acknowledgment and verification of the matching audio attachment.
- No separate media-processing server, paid API or build step.

## Browser compatibility

| Desktop browser | Extensions page | Status |
| --- | --- | --- |
| Google Chrome | `chrome://extensions/` | Target (Chrome 120+); live delivery not verified |
| Brave | `brave://extensions/` | Chromium target; live delivery not independently verified |
| Microsoft Edge | `edge://extensions/` | Expected compatible; not runtime tested |
| Opera / Opera GX | `opera://extensions/` | Expected compatible; not runtime tested |

Use an up-to-date desktop browser with Manifest V3, WebCodecs Opus encoding, Canvas WebP encoding and supported media decoders. GIF animation processing uses `ImageDecoder`. Firefox, Safari and mobile browsers are not supported by this package. Browser policies can restrict unpacked extensions or microphone access.

## Installation

### 1. Download the source

On GitHub, select **Code → Download ZIP**, or use a release ZIP if one has been published. Extract the archive to a permanent folder. The folder you select in the browser must contain `manifest.json` directly. Do not select the ZIP itself. No Node.js, npm or other installation is needed.

### 2. Load the extension

<details open><summary><b>Google Chrome</b></summary>

1. Open `chrome://extensions/` in the address bar.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the extracted folder containing `manifest.json`.
4. Open the Extensions menu (puzzle icon) and pin Orvian SoundSticker if desired.

</details>
<details><summary><b>Brave</b></summary>

1. Open `brave://extensions/`.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the folder containing `manifest.json`.
4. Use the Extensions menu to pin or open Orvian SoundSticker.

</details>
<details><summary><b>Microsoft Edge</b></summary>

1. Open `edge://extensions/`.
2. Enable **Developer mode** (normally in the left sidebar).
3. Click **Load unpacked** and choose the extracted folder containing `manifest.json`.
4. In the Extensions menu, choose to show Orvian SoundSticker in the toolbar if desired.

</details>
<details><summary><b>Opera / Opera GX</b></summary>

1. Open `opera://extensions/` (or `opera:extensions`).
2. Enable **Developer mode**.
3. Click **Load unpacked** or **Load unpacked extension**, then select the folder containing `manifest.json`.
4. Use the Extensions menu to access or pin the extension if your browser offers that option.

</details>

Menu wording may vary by version and language. See [official browser documentation and troubleshooting](docs/INSTALLATION.md). Review the source before installing an unpacked extension; do not bypass organization-managed browser restrictions.

## How to use

1. Open [WhatsApp Web](https://web.whatsapp.com/) in the same browser and use your existing session.
2. Open the intended chat. For a first test, choose your own chat.
3. Click the Orvian SoundSticker toolbar icon. The editor opens inside the WhatsApp tab, not in a new tab.
4. Select **Görsel / video** (image/video). Drag and zoom the media inside the square canvas.
5. Use the video's sound or choose **Ses** (audio). Adjust the waveform selection, duration and volume. Optional recording is under **Ses ayarları**.
6. Add a caption or change the pack and author fields if desired.
7. Click **Sticker gönder** (send sticker). Keep the intended chat selected while processing.
8. The button shows **Gönderiliyor %** (processing progress, not measured network upload). The panel hides on confirmed success. If an error or uncertain result appears, check the chat before retrying.

The current editor interface is in Turkish. See [Türkçe kullanım rehberi](README.tr.md) for the same instructions in Turkish.

## Technical limits

| Parameter | Current implementation |
| --- | --- |
| Input file size | 150 MiB per file |
| Selected audio duration | 0.2–10 seconds |
| Sticker canvas | 512 × 512 pixels |
| Animation target | 30 FPS (static images have no frame rate) |
| Output size | Up to 500,000 bytes each for WebP and Ogg in the sending code |
| Audio | Ogg Opus, mono, 48 kHz |
| UI | Turkish, embedded panel |

Adaptive compression can reduce image quality to meet the size limit; complex clips may still fail. Shorter clips or simpler visuals can help. Background tabs may be throttled or discarded by the browser. There is no automatic retry or automatic update mechanism for an unpacked installation. See [troubleshooting](docs/INSTALLATION.md).

## Privacy and permissions

The extension requests `activeTab`, `scripting` and access to `https://web.whatsapp.com/*` to open the editor and execute user-requested sending. It does not include telemetry, a separate account-login system or a custom backend in this source snapshot. Selected media is processed locally; clicking Send uploads the prepared media through WhatsApp's own infrastructure. The footer link opens the Orvian website only when clicked. Microphone access is optional and subject to browser permission prompts. Read the [privacy notice](PRIVACY.md) for details and limitations.

## Updates and removal

For a manual update, download and extract the new source, replace the files in the existing extension directory (or remove the old extension and load the new directory), click **Reload** on the browser extensions page, then refresh WhatsApp Web. Keep only one version enabled. To uninstall, click **Remove** on the same page. Unsent editor state is not retained across a page refresh.

## Source structure

```text
manifest.json          Extension configuration
background.js          Toolbar action and tab-bound messaging
panel.js               Persistent embedded editor
studio.html / .css     Editor layout and styling
studio.js              Editor and send flow
media.js               Local media encoding
whatsapp.js            Experimental WhatsApp integration
icons/                 Extension icons
docs/                  Installation and troubleshooting
scripts/               Static validation
.github/               CI and issue templates
```

## Contributing

Contributions and compatibility reports are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md), [CHANGELOG.md](CHANGELOG.md) and [SECURITY.md](SECURITY.md). Use synthetic or personally owned test media, and never share WhatsApp session data or private chats in reports. Run `python scripts/validate.py` for the repository's static checks (Python 3 and Node.js required only for development checks, not installation).

## License and disclaimer

The project's original code is distributed under the [MIT License](LICENSE). Third-party trademarks and services retain their respective rights. Orvian SoundSticker is an independent project, not affiliated with, endorsed by or sponsored by WhatsApp or Meta. The unofficial integration may stop working after WhatsApp updates or be subject to platform restrictions. Use media you have permission to share and respect applicable platform terms.
