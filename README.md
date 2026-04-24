# opencode-fi

An OpenCode plugin that auto-plays lofi BGM during AI coding sessions. Music starts when the AI begins responding and stops when the session completes or waits for your input.

Default stream: [Lofi Girl - lofi hip hop radio](https://www.youtube.com/watch?v=jfKfPfyJRdk)

## Prerequisites

You need [mpv](https://mpv.io/) and [yt-dlp](https://github.com/yt-dlp/yt-dlp) for audio playback, and [Bun](https://bun.sh/) to build the plugin.

```bash
# macOS
brew install mpv yt-dlp

# Install Bun if you don't have it
curl -fsSL https://bun.sh/install | bash
```

mpv plays audio-only in the background — no browser, no GUI, no authentication required.

## Quick Install

Run these commands in your terminal:

```bash
# 1. Clone this repository
git clone https://github.com/silloi/opencode-fi.git
cd opencode-fi

# 2. Install dependencies and build
bun install
bun run build

# 3. Copy the built plugin to OpenCode's global plugins directory
mkdir -p ~/.config/opencode/plugins
cp dist/index.js ~/.config/opencode/plugins/opencode-fi.js
```

That's it! Restart OpenCode and lofi BGM will play automatically during AI sessions.

## How It Works

| OpenCode Event | Action |
|---|---|
| `message.part.delta` | **Start BGM** — AI begins generating a response |
| `session.idle` | **Stop BGM** — Session completes |
| `permission.ask` | **Stop BGM** — Waiting for your approval |

## Customization

To change the stream, set the `OPENCODE_FI_URL` environment variable before starting OpenCode:

```bash
export OPENCODE_FI_URL="https://www.youtube.com/watch?v=YOUR_STREAM_ID"
opencode
```

Or edit `src/index.ts` and rebuild.

## Troubleshooting

### BGM does not play
- Make sure `mpv` and `yt-dlp` are installed and available in your `$PATH`.
- Restart OpenCode after installing the plugin.

## Uninstall

```bash
rm ~/.config/opencode/plugins/opencode-fi.js
```

Restart OpenCode to complete removal.

## Supported Platforms

- macOS (tested)
- Linux (mpv and yt-dlp are cross-platform)

## License

MIT
