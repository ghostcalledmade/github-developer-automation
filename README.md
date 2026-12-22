# GitHub Developer Automation Platform

Advanced Node.js + React starter with CI, security checks, AI-assisted code review, and automatic deployment.

## Architecture
- `apps/api`: Express API, health endpoint, optional OpenAI-powered assistant endpoint.
- `apps/web`: React + Vite dashboard.
- `.github/workflows/ci.yml`: lint/build/test on pushes and pull requests.
- `.github/workflows/deploy.yml`: deploy API to Render and web to Vercel after CI passes on `main`.
- `.github/workflows/security.yml`: dependency audit and CodeQL.
- `.github/dependabot.yml`: weekly dependency update PRs.

## Requirements
- Node.js 22+
- npm 10+
- Git and GitHub account
- Optional: OpenAI API key
- Deployment accounts: Render (API) and Vercel (web)

## Local setup
```bash
npm install
cp apps/api/.env.example apps/api/.env
# Optional: add OPENAI_API_KEY to apps/api/.env
npm run dev
```
Web: http://localhost:5173
API: http://localhost:4000/api/health

## GitHub setup
1. Create a repository and push this project.
2. In repository Settings → Secrets and variables → Actions, add:
   - `RENDER_DEPLOY_HOOK`: Render service deploy-hook URL for the API.
   - `VERCEL_TOKEN`: Vercel access token.
   - `VERCEL_ORG_ID`: Vercel organization/team ID.
   - `VERCEL_PROJECT_ID`: Vercel project ID for the React app.
3. Set the Render service root directory to `apps/api`, build command `npm install`, start command `npm start`.
4. Set the Vercel project root directory to `apps/web`, framework preset Vite, build command `npm run build`, output directory `dist`.
5. In Vercel project environment variables, set `VITE_API_URL` to the public Render API origin (for example `https://your-api.onrender.com`).
6. Push to `main`. CI runs first; deployment runs only after CI succeeds.

The deployment workflow uses official Vercel CLI and Render deploy hooks. You must create the hosting projects and secrets; GitHub Actions cannot create third-party accounts or infer credentials.

## AI code review
The workflow posts an AI review comment on pull requests when `OPENAI_API_KEY` is configured as a repository secret. The model is configured by `OPENAI_MODEL` (default `gpt-4.1-mini`). The workflow sends a bounded diff to the API and asks for actionable findings. Never send secrets or private data in PR diffs. The AI review is advisory; human review remains required.

## Security
- CodeQL scans JavaScript/TypeScript.
- `npm audit` runs in CI.
- Dependabot proposes dependency updates.
- Configure branch protection on `main`: require PR, require CI checks, require at least one approval, and disallow force pushes.

## Useful commands
```bash
npm run dev
npm run build
npm run lint
npm test
npm run check
```

## Notes
- The AI endpoint is disabled unless `OPENAI_API_KEY` is set.
- Set `CORS_ORIGIN` on the API to your deployed web URL.
- For production, use HTTPS, rotate secrets, and review AI-generated findings.
