# Qlean

An intelligent Windows desktop and file management assistant powered by AI.

**Philosophy:** Never move or delete files without user approval. Every action is previewed first, with one-click Undo afterward.

## Stack

| Layer    | Technology                          |
| -------- | ----------------------------------- |
| Frontend | React, Electron, TypeScript, Tailwind CSS, Framer Motion |
| Backend  | Python, FastAPI, SQLite             |
| AI       | Ollama (local, default) — OpenAI, Anthropic, Gemini (optional) |

## Project Structure

```
Qlean/
├── frontend/     Electron + React desktop app
├── backend/      FastAPI local API + file indexer
└── README.md
```

## Prerequisites

- **Node.js** 20+
- **Python** 3.11+
- **Ollama** (optional, for local AI)

## Quick Start

### 1. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8742
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

This starts the Vite dev server and launches Electron.

## Development Scripts (root)

```bash
npm install          # install root dev tools
npm run dev          # backend + frontend together
npm run dev:backend  # FastAPI only
npm run dev:frontend # Electron only
```

## Features (Roadmap)

- [x] Project foundation & UI shell
- [x] Dashboard with cleanliness score
- [x] File indexer (background, incremental)
- [ ] AI Desktop Organizer
- [ ] Smart Desktop Spaces
- [ ] Tags & Rules engine
- [ ] Duplicate detection
- [ ] Undo system
- [ ] Timeline & search

## Privacy

Local AI by default. No files uploaded without explicit permission. Sensitive folders can be excluded in Settings.

## License

MIT
