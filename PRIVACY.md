# Privacy notice — Orvian SoundSticker v1.0

This notice describes the supplied browser extension source, not WhatsApp's or GitHub's own services.

## Data and processing

- Selected image, video and audio files, optional microphone recordings, crop settings, captions and sticker metadata are used for the requested editing and sending operation. They are processed using browser media APIs and held in the editor's memory and temporary object URLs.
- The panel remains mounted when hidden. Closing or reloading the WhatsApp tab ends the current editor session. Hiding the panel alone does not erase the selected files; the editor's clear controls can remove the current selection. No persistent sticker library, analytics SDK or custom media-processing backend is implemented in this snapshot.
- Sending explicitly invokes WhatsApp Web's internal media preparation and upload flow. The extension checks the active chat identifier and uses it to bind the send to the intended chat. The prepared media and metadata are sent through WhatsApp infrastructure, and WhatsApp's own privacy policy and retention apply. The extension does not implement separate session extraction, credentials collection or login storage.
- Diagnostic logging is local to the browser and is intended to contain feature availability, upload route, audio verification and acknowledgment fields, not message contents or chat identifiers. Error text from underlying services may contain unexpected information; redact before sharing.
- The website footer link opens `https://orviandev.com/` only on user interaction. External documentation and GitHub badge images are not part of the extension runtime. No independent tracking or remote processing endpoint is present in the packaged source.

## Browser permissions

| Permission | Purpose |
| --- | --- |
| `activeTab` | Access the selected tab on user interaction. |
| `scripting` | Insert the editor and execute the user-requested WhatsApp integration. |
| `https://web.whatsapp.com/*` | Limit the declared host access to WhatsApp Web. |
| Optional microphone prompt | Record audio when the user selects the record control, subject to browser and frame policies. |

Host access and script injection are sensitive capabilities. Review the code before installing. This is an experimental independent extension, not a security-audited or officially approved WhatsApp product.

## Control and removal

Clear the selected media, finish any recording, or close/reload the WhatsApp tab to end the current editor session. Revoke microphone or extension site access using browser settings when desired. Uninstall from the browser's extensions management page. Removing the extension does not delete media already sent to WhatsApp or remove the browser's existing WhatsApp session.

For security reports, see [SECURITY.md](SECURITY.md). Do not include private media or credentials in public reports.
