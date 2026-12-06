# Changelog

## 1.0 — first public release

- Promoted the v0.2.1 development build to the first public version (v1.0). Updated manifest, editor footer and documentation.
- Desktop-only repository documentation in English and Turkish, browser installation guides, privacy and security guidance, issue templates and static checks.
- No functional changes to the sending engine; live delivery remains unverified.

## 0.2.1 — development build

- Positive server acknowledgment and matching audio attachment verification are required before the editor hides automatically.
- Audio metadata and container validation, upload compatibility fallback and diagnostic fields.
- ACK -1 is reported as rejection; uncertain results remain visible and are not automatically retried.
- Known limitation: live WhatsApp delivery is not independently verified.

## 0.2.0

- Replaced toolbar popup with a persistent, tab-bound WhatsApp Web panel.
- Preserve editing while switching tabs or clicking outside the panel; page reload resets state.
- Chat-change guard and separate audio/acknowledgment checks.

## 0.1.9

- 30 FPS target, adaptive WebP compression and changed-region encoding.
- Send-button progress percentage replaces separate progress bar.

## Earlier 0.1.x releases

- Initial local editor, 512 × 512 canvas, audio waveform, trimming, captions and media processing.
- Iterative UI and sending-flow refinements.
