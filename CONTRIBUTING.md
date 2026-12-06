# Contributing

Thanks for helping improve Orvian SoundSticker. Bug reports, browser compatibility checks, documentation and code contributions are welcome.

1. Fork and clone the repository, then create a focused branch.
2. Load the repository directory as an unpacked extension in a supported desktop browser.
3. Make a small, reviewable change. Keep media processing local and permissions minimal; do not introduce account credential collection, remote code loading, or automatic message retries.
4. Run `python scripts/validate.py` (requires Python 3 and Node.js on PATH). Reload the extension and refresh WhatsApp Web to test changes.
5. Test using your own chat and synthetic or permitted media only. Record browser version, OS and actual observed results. Keep simulation results distinct from live sending results.
6. Open a pull request explaining the change, how it was tested and any remaining limitations.

The code uses native ES modules and browser APIs; there is no npm build required. Keep new dependencies license-compatible and document any added permissions or data flows. Do not commit credentials, sessions, private chat media, private keys, or captured network traffic. Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).
