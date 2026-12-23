# Quiz Creator

<p align="center">
  <img alt="version" src="https://img.shields.io/badge/dynamic/json?url=https://raw.githubusercontent.com/Soviji13/quiz-creator/main/manifest.json&query=$.version&label=version">
  <img alt="status" src="https://img.shields.io/github/actions/workflow/status/Soviji13/quiz-creator/ci.yml?branch=main">
  <img alt="coverage" src="https://codecov.io/gh/Soviji13/quiz-creator/graph/badge.svg">
  <a href="https://github.com/Soviji13/quiz-creator/commits"><img alt="lastCommit" src="https://img.shields.io/github/last-commit/Soviji13/quiz-creator"></a>
</p>

<p align="center">
  <a href="https://ko-fi.com/soviji13"><img alt="ko-fi" src="https://ko-fi.com/img/githubbutton_sm.svg"></a>
</p>

Turn your Markdown notes into interactive quizzes directly inside [Obsidian](https://obsidian.md).

**Quiz Creator** is a lightweight, exam-focused Obsidian plugin designed for active recall. Write multiple-choice or open-ended questions inside a simple `quiz` code block and test yourself with automatic scoring, keyword evaluation, and instant explanations—without leaving your notes.

### Key features

- **Multiple-choice questions**: Single or multi-select questions with custom options.
- **Open-ended questions**: Practice active recall with short-answer questions and keyword-based evaluation.
- **Mixed quiz blocks**: Combine multiple question types inside a single quiz block.
- **Instant feedback & explanations**: Check your answers immediately and review detailed explanations.
- **Score summary**: Visual summary of your correct and incorrect answers after submitting.

## Demo

https://github.com/user-attachments/assets/87d9af53-7234-40f5-8343-417ef34b0fef

## Documentation

Full installation guide, syntax reference, and examples are available at:
https://soviji13.github.io/quiz-creator/

Quick links to the main guides in this repository:

- [Install the plugin](./docs/install-the-plugin.md)
- [Create your first quiz](./docs/create-your-first-quiz.md)

## Technologies used

| Technology | Role |
| --- | --- |
| [TypeScript](https://www.typescriptlang.org/) | Type-safe plugin logic and Obsidian integration |
| [React](https://react.dev/) | Interactive quiz UI components |
| [Obsidian API](https://docs.obsidian.md/) | Markdown code block processing and plugin lifecycle |
| [esbuild](https://esbuild.github.io/) | Fast bundling into `main.js` |
| [pnpm](https://pnpm.io/) | Strict, fast package management |
| [Vitest](https://vitest.dev/) | Unit testing and coverage reporting (`@vitest/coverage-v8`) |
| [ESLint](https://eslint.org/) & [eslint-plugin-obsidianmd](https://github.com/obsidianmd/eslint-plugin) | Code linting and Obsidian plugin guidelines enforcement |
| [VitePress](https://vitepress.dev/) | Documentation site generator |

## Project structure

```text
quiz-creator/
├── src/
│   ├── main.ts              # Plugin entry point and lifecycle (onload / onunload)
│   ├── constants.ts         # Shared plugin constants
│   ├── processors/          # Obsidian Markdown code block processor
│   ├── services/            # Core logic: quiz parsing and answer evaluation
│   ├── types/               # TypeScript interfaces for quizzes, questions, answers, and results
│   ├── ui/
│   │   ├── components/      # React components for rendering quizzes and answers
│   │   └── hooks/           # Custom React hooks for quiz state management
│   ├── styles/              # Modular CSS stylesheets bundled into styles.css
│   ├── utils/               # Helper utilities and regular expressions
│   └── tests/               # Vitest unit tests
├── docs/                    # VitePress documentation site (English & Spanish)
└── .github/workflows/       # CI workflows (lint, tests, build, coverage, docs deploy)
```

## Commands

- `pnpm install`: install project dependencies
- `pnpm dev`: compile in watch mode for local Obsidian development
- `pnpm run build`: type-check and build for production
- `pnpm run lint`: run ESLint checks
- `pnpm test`: run the unit test suite
- `pnpm run test:coverage`: run tests with coverage report
- `pnpm docs:dev`: run the documentation site locally
- `pnpm docs:build` / `pnpm docs:preview`: build and preview the documentation site

## Contributing

Contributions are welcome! Before opening an issue or pull request, please read [CONTRIBUTING.md](./CONTRIBUTING.md) for the commit message, branch naming, and issue guidelines.

## Contact

- **Author**: Sofía Villalba Jiménez ([@Soviji13](https://github.com/Soviji13))
- **Email**: [sofiasivillalbajimenez@gmail.com](mailto:sofiasivillalbajimenez@gmail.com)
- **Questions, bugs & feature ideas**: [GitHub Issues](https://github.com/Soviji13/quiz-creator/issues)
- **Support the project**: [Ko-fi](https://ko-fi.com/soviji13)

## License

GPL-3.0-or-later. See [LICENSE](./LICENSE).
