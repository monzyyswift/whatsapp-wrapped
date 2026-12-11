# WhatsApp Wrapped

Your personal WhatsApp year in review — like Spotify Wrapped, but for your chats.

Turn your exported WhatsApp chat into an interactive, visual recap: message stats, top contacts, emoji usage, reply streaks, milestones, sentiment trends, and more.

---

## Features

- **Parser CLI** — Parse WhatsApp `.txt` exports (Indonesian & English formats) into structured JSON
- **Rich Analytics** — Volume heatmaps, reply dynamics, streaks, sentiment, language detection, media breakdown
- **Interactive Web App** — Visual "Story" view, "Receipt" summary, and "Dashboard" for deep dive
- **Demo Mode** — Try it instantly with included sample data
- **Privacy-First** — Runs 100% locally, no data leaves your machine

---

## Project Structure

```
whatsapp-wrapped/
├── parser/          # CLI parser (Node.js + TypeScript)
│   ├── src/
│   │   ├── index.ts     # CLI entry point
│   │   ├── parse.ts     # WhatsApp .txt → structured messages
│   │   └── analyze.ts   # Messages → WrappedData analytics
│   └── bin/             # Compiled CLI binary
├── web/             # React + Vite + Tailwind frontend
│   ├── src/
│   │   ├── components/  # ImportScreen, WrappedExperience, ReceiptView, Dashboard
│   │   ├── hooks/       # useWrappedLoader
│   │   └── utils/       # chatCode (shareable links)
│   └── index.html
├── shared/          # Shared TypeScript types (single source of truth)
│   └── src/index.ts     # WrappedData, ParseResult, etc.
└── package.json     # Workspace root (npm workspaces)
```

---

## Quick Start

### Prerequisites

- Node.js ≥ 20
- npm ≥ 10

### Install

```bash
npm install
npm run build   # builds parser + web
```

---

## Usage

### 1. Export your WhatsApp chat

On your phone: **Chat → More → Export Chat → Without Media** → save as `.txt`

### 2. Parse via CLI

```bash
# Basic
npm run parse -- chat.txt wrapped-data.json

# With options
npm run parse -- -i chat.txt -o wrapped-data.json -l id -y 2026 -v
```

| Option | Description |
|--------|-------------|
| `-i, --input` | Input `.txt` file |
| `-o, --output` | Output `wrapped-data.json` |
| `-l, --locale` | `id` \| `en` \| `auto` (default: `auto`) |
| `-y, --year` | Filter to specific year (e.g., `2026`) |
| `-t, --timezone` | IANA timezone (default: system) |
| `-v, --verbose` | Detailed logging |
| `-h, --help` | Show help |

### 3. View in the web app

```bash
npm run dev      # starts Vite dev server at http://localhost:5173
```

- Drag & drop your `wrapped-data.json` onto the import screen
- Or click **"Load Demo"** to explore with sample data

---

## Web App Views

| View | Description |
|------|-------------|
| **Story** | Swipeable, animated "Instagram Stories" style recap |
| **Receipt** | Printable one-page summary (PNG/PDF via browser print) |
| **Dashboard** | Interactive charts, tables, and deep-dive metrics |

---

## Data Schema (Shared)

All types live in `@whatsapp-wrapped/shared` — used by both parser and web.

Key interfaces:

```ts
interface WrappedData {
  meta: Meta;                    // year, participants, date range
  volume: VolumeMetrics;         // heatmaps, peaks, totals
  people: PeopleMetrics;         // top contacts, groups, reply speed
  content: ContentMetrics;       // word cloud, emojis, languages
  media: MediaMetrics;           // photos, videos, voice notes, links
  dynamics: DynamicsMetrics;     // reply times, streaks, response rate
  moments: MomentsMetrics;       // milestones, anniversaries
  sentiment: SentimentMetrics;   // positive/neutral/negative trends
  style: StyleMetrics;           // punctuation, caps, formality
}
```

See `shared/src/index.ts` for full definitions.

---

## Scripts

| Command | Description |
|---------|-------------|
| `npm run parse` | Run parser CLI (args forwarded) |
| `npm run build` | Build web app for production |
| `npm run dev` | Start web dev server |
| `npm run preview` | Preview production build |
| `npm run typecheck` | Type-check all workspaces |

---

## Supported Export Formats

- **Indonesian**: `DD/MM/YYYY, HH.MM - Sender: Message`
- **English (US/UK)**: `MM/DD/YY, HH:MM - Sender: Message` or `DD/MM/YYYY, HH:MM - Sender: Message`
- **24h / 12h (AM/PM)** both supported
- System messages (joined, left, deleted, etc.) are parsed and flagged

---

## Tech Stack

- **Parser**: Node.js, TypeScript, `date-fns`, `franc` (language detection), `emoji-regex`
- **Web**: React 18, Vite 6, Tailwind CSS 4, Lucide icons
- **Shared**: Pure TypeScript types (zero deps)
- **Monorepo**: npm Workspaces

---

## Privacy

- **No network calls** — parser and web app run entirely offline
- **No analytics, no tracking** — your chats never leave your device
- **Open source** — audit the code yourself

---

## License

MIT — do whatever you want.

---

## Contributing

Issues and PRs welcome. Please run `npm run typecheck` before committing.

---

## Acknowledgements

- Inspired by [Spotify Wrapped](https://spotify.com/wrapped)
- WhatsApp export format reverse-engineered from community docs
- Built with ❤️ for personal use — share your wrapped!