# Installation & troubleshooting

## Where to download

Use **Code → Download ZIP** on the repository page. A GitHub Release can also contain an installable source ZIP; use it only if actually published. Extract all files before loading. If the archive creates an outer folder, open it until you find `manifest.json` alongside `background.js` and `studio.html`. Select that directory, not individual files. Keep the folder in place after installing.

For developers using Git:

```sh
git clone https://github.com/svorssy/whatsapp-sound-sticker.git
```

Load the cloned repository directory that contains `manifest.json`.

## Browser documentation

- [Chrome developer installation instructions](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world)
- [Brave Chromium extension overview](https://brave.com/learn/using-chrome-extensions-in-brave/) and [Brave community instructions for unpacked extensions](https://community.brave.app/t/debugging-custom-extension-add-ons/169217)
- [Microsoft Edge sideloading instructions](https://learn.microsoft.com/en-us/microsoft-edge/extensions/getting-started/extension-sideloading)
- [Opera testing and debugging instructions](https://help.opera.com/en/extensions/testing/)

Developer mode and Load unpacked are standard local installation features, not a browser-store listing or security certification. This project does not require modifying browser security settings or bypassing administrative policies.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| Manifest missing / unreadable | Extract ZIP; choose the directory directly containing `manifest.json`. |
| No Load unpacked button | Check Developer mode and whether your browser supports local extensions. Organization policy may prevent installation. |
| WA badge or nothing opens | Activate the WhatsApp Web tab, refresh it after installation, then click the toolbar icon. |
| Panel stays open after switching tabs | Expected; it is embedded in the original WhatsApp tab. X hides it. Refreshing the page resets edits. |
| Send button unavailable | Select a visual and readable audio; wait for audio decoding and finish recording. |
| Audio cannot be decoded | Try a separate MP3, WAV or Ogg file. Not every codec is supported by every browser. |
| Opus encoder unavailable | Update the browser or use a supported Chromium build. WebCodecs Opus support is required. |
| Media read / seeked error | Try a shorter, locally available video in a common browser-supported format such as H.264 MP4. |
| Sticker exceeds size limit | Shorten the selection or use simpler visuals. Compression may lower quality. |
| Processing is slow | Keep the WhatsApp tab in the foreground; shorten complex clips. Background tabs may be throttled. |
| Microphone does not work | Check the browser's microphone permissions for the context. Embedded-frame policies may prevent recording. External audio files are an alternative. |
| WhatsApp module not found / incompatible API | WhatsApp may have changed its internal modules. Refresh, check for a newer extension version, and report the issue if it persists. |
| ACK -1 | WhatsApp rejected the message. Check the chat and account/client compatibility; do not assume that a visible local bubble means delivery. |
| Audio attachment not verified or server acknowledgment missing | Check the actual chat and sound before retrying to avoid duplicate messages. |
| Panel does not hide | It hides automatically only on a positive server acknowledgment and matching audio verification; X can hide it manually. |

## Reporting a bug

Use the GitHub issue form with extension version, browser and version, OS, error text, and reproducible steps. Use a synthetic media sample and your own chat for testing. Redact chat identifiers, phone numbers, session data, message text and private media. The extension emits diagnostic fields about its send stage, audio verification, feature flags, upload route and acknowledgment. Do not post raw WhatsApp network traces or full console dumps.

## Update and uninstall

Replace the contents of the loaded source directory with the updated version and reload the extension from its management page. Refresh WhatsApp Web afterwards. Alternatively remove the old extension and load the new folder. Unpacked installations do not receive automatic store updates. To remove, select Remove on the extensions page and refresh WhatsApp Web.
