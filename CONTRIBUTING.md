# Contributing to Quiz Creator

Thank you for your interest in contributing to **Quiz Creator**! All contributions must follow the guidelines below from now on to keep the repository clean, consistent, and easy to maintain.

## Issues

Use [GitHub Issues](https://github.com/Soviji13/quiz-creator/issues) for:

- **Bug reports**: Report unexpected behavior, crashes, or parsing/evaluation errors. Include steps to reproduce and an example quiz block when possible.
- **Internal code improvements**: Propose refactors, technical cleanup, test coverage improvements, or architectural enhancements.
- **Feature requests**: Suggest new features or improvements to existing ones.

Before opening a new issue, please search existing issues to avoid duplicates.

## Discussions

Use [GitHub Discussions](https://github.com/Soviji13/quiz-creator/discussions) for:

- **Questions and help**: Ask how to use the plugin, configure quiz blocks, or troubleshoot setup issues.
- **Ideas and feedback**: Share early ideas, gather feedback, or talk through potential features before opening an issue.
- **General conversation**: Discuss anything related to **Quiz Creator** that does not require a tracked issue.

## Branch naming

Every branch must follow this format, using the same tag prefix as our Conventional Commits:

```text
<type>/<issue-number>-<short-description>
```

- `<type>`: One of the commit tags listed below (`feat`, `fix`, `refactor`, `style`, `perf`, `build`, `chore`, `docs`, `test`).
- `<issue-number>`: The number of the GitHub issue this branch addresses.
- `<short-description>`: A concise summary in `kebab-case` (lowercase letters and hyphens).

### Examples

- `feat/25-show-expected-answer`
- `fix/14-open-ended-scoring`
- `refactor/22-simplify-quiz-view`
- `docs/36-improve-readme-and-contributing`
- `chore/33-review-workflows`

## Commit messages (Conventional Commits)

All commits must follow the [Conventional Commits](https://www.conventionalcommits.org/) format:

```text
<type>: <short title>

Closes #<issue-number>
```

- Write a clear, concise title in the imperative mood.
- Include `Closes #<issue-number>` in the commit footer to link and automatically close the corresponding issue when merged.
- If extra context is needed, add an optional body between the title and the footer separated by blank lines.

### Example

```text
feat: add keyword highlighting for open-ended questions

Closes #26
```

### Commit tags

| Tag | Purpose |
| --- | --- |
| `feat` | A new feature for the user |
| `fix` | A bug fix |
| `refactor` | Internal code restructuring or cleanup that neither fixes a bug nor adds a feature |
| `style` | Code formatting, whitespace, CSS/visual styling, or lint fixes with no logic changes |
| `perf` | Performance improvements |
| `build` | Changes to the build system, bundler (`esbuild`), or external dependencies (`package.json`, `pnpm-lock.yaml`) |
| `chore` | Maintenance tasks, tooling, CI workflows, or repository configuration |
| `docs` | Documentation-only changes (README, VitePress docs, contributing guide, comments) |
| `test` | Adding or updating tests |

## Pull requests

1. Create your branch from `main` using the [branch naming convention](#branch-naming).
2. Install dependencies with `pnpm install`.
3. Make your changes and verify everything passes locally:
   ```bash
   pnpm run lint
   pnpm test
   pnpm run build
   ```
4. Commit your changes following the [commit message convention](#commit-messages-conventional-commits).
5. Open a pull request against `main` using the structure below.

### Pull request structure

All pull request descriptions must follow this template:

```markdown
## Context
Explain why this change is needed and list the issue(s) it closes:
- Closes #<issue-number>

## What changed
Summarize the changes introduced in this PR.

## What was there before
Describe the previous behavior or state before these changes.

## How to verify
List the steps, commands, or test cases to verify the changes.

## Extras
Optional screenshots, recordings, or any additional notes.
```
