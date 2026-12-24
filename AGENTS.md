# Quiz Creator — Agent Guidelines

## 1. Application concept

**Quiz Creator** is an Obsidian community plugin built with TypeScript and React, designed for **active recall** and exam preparation. It intercepts fenced `quiz` code blocks in Markdown notes and transforms them into interactive quizzes directly inside Obsidian, featuring:

- **Multiple-choice questions** (single-select and multi-select).
- **Open-ended questions** with case-insensitive keyword detection and highlighting.
- **Mixed quiz blocks** combining both question types.
- **Automatic evaluation**, instant visual feedback, collapsible explanations, and a **score summary**.

Technical summary:

- **Entry point**: `src/main.ts` compiled to `main.js`, loaded by Obsidian.
- **Stylesheet entry point**: `src/styles/index.css` bundled to `styles.css`.
- **Required release artifacts**: `main.js`, `manifest.json`, and `styles.css`.
- **Platform support**: Desktop and mobile (`"isDesktopOnly": false` in `manifest.json`).

## 2. Architecture & bilingual documentation

### Where to view the architecture

The single source of truth for how **Quiz Creator** is structured, its separation of concerns, data flow, and architecture diagrams is `docs/internal/architecture.md`.

Agents must always use the English `.md` documentation files as their sole source of truth. Spanish documentation exists solely for user comprehension.

### Absolute English ↔ Spanish parity in `docs/`

Everything under `docs/` — **both public documentation and internal documentation** — must maintain **absolute coherence** between its English and Spanish versions:

- **Public documentation**: `docs/` ↔ `docs/es/`
- **Internal documentation**: `docs/internal/` ↔ `docs/internal/es/`

Whenever you add, modify, or remove content, sections, examples, or diagrams in one language, you **must** update its counterpart in the other language in the same change so both versions stay 100% aligned.

## 3. Mandatory agent workflow

1. **Always follow `CONTRIBUTING.md`**:
   - Read `CONTRIBUTING.md` before starting any task.
   - Follow its rules for GitHub Issues, branch naming (`<type>/<issue-number>-<short-description>`), Conventional Commits (`<type>: <short title>` with `Closes #<issue-number>` in the footer), local verification commands, and the pull request description template.

2. **Always check the architecture and diagrams first**:
   - Whenever asked to implement a new feature or fix a bug, always inspect `docs/internal/architecture.md` (and its diagrams) first to understand how the application is composed, how data flows across layers, and where the change belongs.

3. **Research and explain before taking any action**:
   - Before writing code or modifying files, always:
     - Research the available options and trade-offs.
     - Check how real-world Obsidian community plugins solve that functionality.
     - Investigate relevant best practices (Obsidian API guidelines, TypeScript, React, testing).
     - Explain to Sofía how the plugin's flows and/or structures would be updated, **pointing out only what would be modified**.

4. **Communicate in Spanish**:
   - Even though repository guidelines and code are written in English, **always communicate with Sofía in Spanish**.

5. **Implement incrementally, one script/file at a time**:
   - Do **not** implement all scripts or files at once.
   - Implement changes **step by step, one file/script at a time**, let Sofía review each one, and only move on to the next after she approves; if something needs changes, fix the current file before proceeding.

## 4. Environment, tooling & development commands

- **Node.js**: Current LTS (Node 18+ recommended).
- **Package manager: `pnpm`** (required — `pnpm-lock.yaml` and `pnpm-workspace.yaml` pin dependency resolution, and `packageManager` in `package.json` pins the exact pnpm version). `pnpm` enforces a strict `node_modules` layout and blocks dependency install/postinstall scripts unless explicitly allow-listed in `pnpm-workspace.yaml` (`allowBuilds`).
- **Bundler: `esbuild`** (`esbuild.config.mjs` compiles `src/main.ts` → `main.js` and `src/styles/index.css` → `styles.css`).
- **Types & testing**: `obsidian` type definitions, TypeScript, React, and Vitest (`@vitest/coverage-v8`).
- **Documentation site**: VitePress (`docs/`).

### Common commands

| Command | Purpose |
| --- | --- |
| `pnpm install` | Install dependencies |
| `pnpm run dev` | Watch mode: compile `main.js` and `styles.css` with inline sourcemaps |
| `pnpm run build` | Type-check (`tsc -noEmit -skipLibCheck`) and build minified production bundles |
| `pnpm run lint` | Run ESLint with `eslint-plugin-obsidianmd` across the repository |
| `pnpm test` | Run the Vitest unit test suite once |
| `pnpm run test:watch` | Run Vitest in watch mode |
| `pnpm run test:coverage` | Run Vitest with V8 coverage reporting |
| `pnpm docs:dev` | Start the local VitePress documentation server |
| `pnpm docs:build` | Build the static VitePress documentation site |
| `pnpm docs:preview` | Preview the built VitePress documentation site |

### Linting

- ESLint is configured with `eslint-plugin-obsidianmd` to enforce Obsidian-specific rules.
- Always run `pnpm run lint`, `pnpm test`, and `pnpm run build` locally before pushing.
- CI automatically lints, tests, and builds every push and pull request.

## 5. File & folder conventions

- Refer to `docs/internal/architecture.md` as the source of truth for the real project layout and layer boundaries:
  - **Obsidian boundary** (`src/main.ts`, `src/processors/`): the only layer coupled to the Obsidian API.
  - **Domain services** (`src/services/`, `src/types/`, `src/utils/`): pure TypeScript modules with no Obsidian or DOM dependencies, unit-tested with Vitest.
  - **UI layer** (`src/ui/`, `src/styles/`): React components, hooks, and modular CSS.
- **Keep `src/main.ts` minimal**: Focus only on plugin lifecycle (`onload`, `onunload`, registering processors/commands). Delegate feature logic to dedicated modules.
- **Split large files**: If a file grows beyond ~200–300 lines, consider splitting it into focused modules with clear single responsibilities.
- **Do not commit build artifacts**: Never commit `node_modules/`, `main.js`, `styles.css`, coverage reports, or VitePress build output.
- Keep the plugin lightweight. Avoid large dependencies and prefer browser-compatible packages.

## 6. Obsidian plugin guidelines

### Manifest rules (`manifest.json`)

- Must include:
  - `id` (plugin ID; must match the folder name for local dev; **never change `id` after release**)
  - `name`
  - `version` (Semantic Versioning `x.y.z`)
  - `minAppVersion` (keep accurate when adopting newer Obsidian APIs)
  - `description`
  - `isDesktopOnly` (boolean; currently `false`)
  - Optional: `author`, `authorUrl`, `fundingUrl`
- Canonical validation rules: https://github.com/obsidianmd/obsidian-releases/blob/master/.github/workflows/validate-plugin-entry.yml

### Testing & manual verification

- Run automated unit tests with `pnpm test` (and `pnpm run test:coverage` when checking coverage).
- For manual testing inside Obsidian, copy `main.js`, `manifest.json`, and `styles.css` to:
  ```text
  <Vault>/.obsidian/plugins/quiz-creator/
  ```
- Reload Obsidian and enable the plugin in **Settings → Community plugins**.

### Commands & settings

- Register any user-facing commands via `this.addCommand(...)` with stable command IDs (never rename once released).
- If plugin settings are added, provide a settings tab, sensible defaults, and validation, persisting data with `this.loadData()` / `this.saveData()`.

### Versioning & releases

- Bump `version` in `manifest.json` (SemVer) and update `versions.json` to map plugin version → minimum app version (`pnpm run version`).
- GitHub release tags must exactly match `manifest.json`'s `version` without a leading `v`.
- Attach `manifest.json`, `main.js`, and `styles.css` as individual release assets.

### Security, privacy, and compliance

Follow Obsidian's **Developer Policies** and **Plugin Guidelines**:

- Default to local/offline operation. Only make network requests when essential to a feature.
- No hidden telemetry. Any optional analytics or third-party service requires explicit opt-in and clear disclosure in `README.md` and settings.
- Never execute remote code, fetch and eval scripts, or auto-update plugin code outside normal releases.
- Minimize scope: read/write only what is necessary inside the vault; never access files outside the vault.
- Respect user privacy: never collect or transmit vault contents, filenames, or personal data without explicit consent.
- Avoid deceptive patterns, ads, or spammy notifications.
- Register and clean up all DOM, app, interval, and render listeners using Obsidian's `this.register*` helpers (and `MarkdownRenderChild` for code block processors) so the plugin unloads cleanly without leaks.

### UX & copy guidelines

- Prefer sentence case for headings, buttons, and titles.
- Use clear, action-oriented imperatives in step-by-step copy.
- Use **bold** for literal UI labels and prefer "select" for interactions.
- Use arrow notation for navigation: **Settings → Community plugins**.
- Keep in-app strings short, consistent, and free of jargon.

### Performance

- Keep startup light (`onload`); defer heavy work until needed.
- Batch disk access and avoid excessive vault scans.
- Debounce/throttle expensive operations triggered by file system events.

### Coding conventions & mobile

- Use strict TypeScript (`"strict": true`) and prefer `async/await` over raw promise chains, handling errors gracefully.
- Bundle everything into `main.js` (no unbundled runtime dependencies).
- Avoid Node/Electron-only APIs to keep mobile compatibility (`"isDesktopOnly": false`).
- Avoid large in-memory structures to stay within mobile memory constraints.

### Agent do / don't

**Do**

- Consult `CONTRIBUTING.md` and `docs/internal/architecture.md` before planning or coding.
- Research real-world Obsidian plugin patterns and explain only what will be modified before acting.
- Communicate in Spanish and implement one file/script at a time for review.
- Keep `docs/` (public and internal) strictly synchronized between English and Spanish.
- Use `this.register*` helpers and `MarkdownRenderChild` cleanup so reload/unload never leaks resources.

**Don't**

- Implement multiple scripts at once without Sofía's step-by-step review.
- Leave English and Spanish docs out of sync under `docs/`.
- Introduce network calls or cloud dependencies without explicit user-facing justification, opt-in, and documentation.
- Commit generated build artifacts (`main.js`, `styles.css`, `node_modules/`).

## 7. Troubleshooting & references

- **Plugin doesn't load**: verify `main.js`, `manifest.json`, and `styles.css` are at the top level of `<Vault>/.obsidian/plugins/quiz-creator/`.
- **Missing bundle**: run `pnpm run build` or `pnpm run dev`.
- **Mobile issues**: confirm no desktop-only Node/Electron APIs were introduced.
- **References**:
  - Obsidian API documentation: https://docs.obsidian.md
  - Developer policies: https://docs.obsidian.md/Developer+policies
  - Plugin guidelines: https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines
  - Obsidian style guide: https://help.obsidian.md/style-guide
