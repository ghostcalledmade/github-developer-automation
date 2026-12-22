# GitHub AI Developer Assistant v0.2.0

A Windows Electron desktop companion with three workflows:

- **AI Chat** — connect an OpenAI-compatible chat-completions endpoint.
- **Auto Code Fix** — choose a project folder and relative file path, ask AI for a complete replacement, review it, then explicitly apply it. A timestamped backup is created beside the original.
- **One-Click Deployment** — run an existing npm script from the selected project's root `package.json`. The app asks for confirmation before starting.

## Run locally

```bash
npm install
npm start
```

## Build Windows installer

```bash
npm run dist:win
```

## Safety notes

- The API key is held in the app session only and is not persisted to disk.
- AI changes require preview and an explicit Apply click. A backup is created before writing.
- File operations are restricted to the selected workspace and regular text files smaller than 500 KB.
- Deployment runs only a named script present in the selected project's `package.json`, without shell interpolation. Review the script and project before running it.
- AI output may be incorrect. Review and test changes before committing or deploying.
