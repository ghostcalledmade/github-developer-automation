# GitHub AI Developer Assistant (Desktop MVP)

A separate Electron Windows desktop app. It does not modify or replace the existing Node.js/React/Python services.

## Run locally
1. Install Node.js 20 or newer.
2. From this directory run `npm install`.
3. Run `npm start`.

## Configure AI
Open **AI Provider Settings** and enter an OpenAI-compatible API base URL, model name, and API key. The app sends chat requests to `/chat/completions`. The API key is kept in memory for the current app session and is not saved to disk.

## Build Windows installer
Run `npm run dist:win`. The installer is written to `dist/`.

## Scope
This is the first desktop MVP: AI chat only. GitHub repository controls, code edits, automatic fixes, and deployment actions are not yet implemented. Do not provide production credentials to an untrusted AI provider.
