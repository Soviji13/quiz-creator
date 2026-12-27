# Architecture

**Quiz Creator** is an Obsidian community plugin written in TypeScript and React. It intercepts fenced `quiz` code blocks in Markdown notes, parses them into structured questions, and renders an interactive quiz with automatic evaluation and explanations.

## Plugin overview and lifecycle

- **Entry point**: `src/main.ts` exports `QuizCreatorPlugin`, which extends Obsidian's `Plugin` class.
- **Initialization (`onload`)**: Keeps startup lightweight by calling `registerQuizProcessor(this)` from `src/processors/quizProcessor.tsx`.
- **Markdown code block integration**: `registerQuizProcessor` calls `plugin.registerMarkdownCodeBlockProcessor('quiz', ...)`. Whenever Obsidian renders a `quiz` code block:
  1. The raw block text is parsed with `parseQuiz(source)`.
  2. A React root is created on the container element (`createRoot(el)`) and renders `<QuizViewComponent quizQuestions={quizQuestions} />`.
  3. A `MarkdownRenderChild` is registered via `ctx.addChild(child)` with `child.onunload = () => root.unmount()`, ensuring React cleans up properly when the note or block is unloaded.
- **Platform compatibility**: `manifest.json` sets `"isDesktopOnly": false`, so the plugin targets both desktop and mobile Obsidian (minimum app version `1.14.4`).

## Project structure

```text
quiz-creator/
├── src/
│   ├── main.ts                        # Plugin entry point and lifecycle (onload)
│   ├── constants.ts                   # Shared constants (OVER_SCORE)
│   ├── processors/
│   │   └── quizProcessor.tsx          # Obsidian `quiz` code block processor & React lifecycle bridge
│   ├── services/                      # Pure domain logic (no Obsidian or React dependencies)
│   │   ├── parseQuiz.ts               # Parses raw `quiz` code block syntax into QuizQuestion[]
│   │   ├── evaluateChoices.ts         # Evaluates multiple-choice answers
│   │   └── evaluateOpenEnded.ts       # Evaluates open-ended answers by keyword matching
│   ├── types/                         # TypeScript domain interfaces and type aliases
│   │   ├── quiz.ts                    # QuizBlock, QuizQuestion, QuizResult
│   │   ├── questions.ts               # ChoiceQuestionBlock, OpenEndedBlock
│   │   ├── answers.ts                 # ChoiceAnswer, OpenEndedAnswer, user answer maps
│   │   └── results.ts                 # Result
│   ├── ui/
│   │   ├── components/
│   │   │   ├── QuizViewComponent.tsx       # Top-level quiz container, actions, and score summary
│   │   │   ├── QuizBlockComponent.tsx      # Question wrapper and collapsible explanation
│   │   │   ├── TestAnswerComponent.tsx     # Selectable option for multiple-choice questions
│   │   │   └── OpenEndedAnswerComponent.tsx # Textarea input and expected-answer keyword highlight
│   │   └── hooks/
│   │       └── useQuiz.ts             # `useTest` hook managing selections, results, and score
│   ├── styles/                        # Modular CSS bundled into styles.css
│   │   ├── index.css                  # Stylesheet entry point importing all modules
│   │   ├── buttons.css
│   │   ├── quiz-block.css
│   │   ├── test-answer.css
│   │   └── openEnded-answers.css
│   ├── utils/
│   │   └── regex.ts                   # `escapeRegex` helper for parser and keyword highlighting
│   └── tests/
│       └── services/                  # Vitest unit tests for parser and evaluators
│           ├── parseQuiz.test.ts
│           ├── evaluateChoices.test.ts
│           └── evaluateOpenEnded.test.ts
├── docs/                              # VitePress documentation site
│   ├── .vitepress/config.ts           # VitePress configuration (EN & ES locales)
│   ├── index.md                       # English documentation pages
│   ├── installation/
│   │   ├── brat.md                    # Recommended installation via BRAT
│   │   └── manual.md                  # Manual installation from source code
│   ├── create-your-first-quiz.md
│   ├── es/                            # Spanish documentation pages
│   ├── images/                        # Documentation screenshots
│   └── internal/
│       ├── architecture.md            # This technical architecture guide
│       ├── initial-flow.md            # Initial general flow and Mermaid diagram
│       └── es/
│           ├── architecture.md        # Spanish translation of this guide
│           └── flujo_inicial.md       # Spanish translation of the initial flow guide
└── .github/workflows/                 # CI/CD and repository automation
    ├── ci.yml                         # Lint, tests with coverage (Codecov), and build
    ├── deploy-docs.yml                # Builds and deploys VitePress docs to GitHub Pages
    ├── release.yml                    # Tag validation, provenance attestation, and draft release
    ├── labeler.yml                    # Automatic PR labeling
    └── release-drafter.yml            # Automatic draft release notes on pushes to main
```

## Core data flow

Every `quiz` code block follows a unidirectional pipeline from Markdown text to evaluated results:

```text
Obsidian `quiz` code block (raw Markdown string)
  │
  ▼
src/processors/quizProcessor.tsx (`registerQuizProcessor`)
  │  Passes raw block text to parser and mounts React root
  ▼
src/services/parseQuiz.ts (`parseQuiz`)
  │  Splits blocks by `---`, parses `#` question, `?` explanation,
  │  `[x]` / `[]` choices, or `>` open-ended answer with `*keywords*`
  │  Produces `QuizQuestion[]` (`ChoiceQuestionBlock | OpenEndedBlock`)
  ▼
src/ui/components/QuizViewComponent.tsx + src/ui/hooks/useQuiz.ts (`useTest`)
  │  Renders `QuizBlockComponent` with either `TestAnswerComponent`
  │  or `OpenEndedAnswerComponent`; tracks `testSelections` and `openEndedSelections`
  ▼
Evaluation on submit (`getResults` in `useTest`)
  ├── src/services/evaluateChoices.ts (`evaluateChoices`)
  │     Scores each choice question proportionally when selected count <= correct count
  └── src/services/evaluateOpenEnded.ts (`evaluateOpenEnded`)
        Scores each open-ended question by the fraction of case-insensitive keywords matched
  ▼
Results & feedback UI
  - Combines `correctCount` and `totalQuestions`, scaled to `OVER_SCORE` (10)
  - Locks inputs and reveals visual feedback:
    - `TestAnswerComponent`: highlights correct/incorrect borders
    - `OpenEndedAnswerComponent`: displays expected answer with matched/missed keywords
    - `QuizBlockComponent`: reveals optional collapsible explanation
```

### Separation of concerns

- **Obsidian boundary (`src/main.ts`, `src/processors/`)**: The only layer coupled to the Obsidian API (`Plugin`, `MarkdownRenderChild`).
- **Domain services (`src/services/`, `src/types/`, `src/utils/`)**: Pure TypeScript modules with no Obsidian or DOM dependencies, making them directly unit-testable with Vitest.
- **UI layer (`src/ui/`, `src/styles/`)**: React components and the `useTest` state hook that render parsed questions and delegate scoring to `src/services/`.

## Build and bundling

`esbuild.config.mjs` compiles the plugin using two parallel esbuild contexts:

1. **JavaScript bundle**: Compiles `src/main.ts` to root `main.js` (CommonJS, `es2021`), keeping `obsidian`, `electron`, CodeMirror packages, and Node built-ins external.
2. **Stylesheet bundle**: Bundles `src/styles/index.css` (and its `@import`ed CSS files) into root `styles.css`.

In production (`pnpm run build`), TypeScript type-checking (`tsc -noEmit -skipLibCheck`) runs first, followed by minified esbuild output without inline sourcemaps. Generated files (`main.js`, `styles.css`) are not committed to git; they are attached to GitHub Releases alongside `manifest.json` by `.github/workflows/release.yml`.

## Technology stack

| Technology | Role |
| --- | --- |
| [TypeScript](https://www.typescriptlang.org/) | Type-safe plugin logic and Obsidian integration |
| [React](https://react.dev/) | Interactive quiz UI components |
| [Obsidian API](https://docs.obsidian.md/) | Markdown code block processing and plugin lifecycle |
| [esbuild](https://esbuild.github.io/) | Fast bundling into `main.js` and `styles.css` |
| [pnpm](https://pnpm.io/) | Strict, fast package management |
| [Vitest](https://vitest.dev/) | Unit testing and coverage reporting (`@vitest/coverage-v8`) |
| [ESLint](https://eslint.org/) & [eslint-plugin-obsidianmd](https://github.com/obsidianmd/eslint-plugin) | Code linting and Obsidian plugin guidelines enforcement |
| [VitePress](https://vitepress.dev/) | Documentation site generator |

## Development commands

All scripts are defined in `package.json` and run with `pnpm`:

| Command | Description |
| --- | --- |
| `pnpm install` | Install project dependencies |
| `pnpm dev` | Compile `main.js` and `styles.css` in watch mode with inline sourcemaps |
| `pnpm run build` | Run TypeScript type-checking and build minified production bundles |
| `pnpm run lint` | Run ESLint checks across the repository |
| `pnpm test` | Run the Vitest unit test suite once |
| `pnpm run test:watch` | Run Vitest in watch mode |
| `pnpm run test:coverage` | Run unit tests with V8 coverage reporting |
| `pnpm docs:dev` | Start the local VitePress documentation server |
| `pnpm docs:build` | Build the static VitePress documentation site |
| `pnpm docs:preview` | Preview the built VitePress documentation site locally |
| `pnpm run version` | Bump versions in `manifest.json` and `versions.json` via `version-bump.mjs` |
