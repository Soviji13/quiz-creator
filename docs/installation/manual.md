# Install from source code

You can build and install **Quiz Creator** directly from its source code if you prefer not to use [BRAT](./brat.md) or want to test the latest changes from the repository.

> [!tip] Prefer not to build locally?
> You can also download the pre-built `main.js`, `manifest.json`, and `styles.css` files directly from the [GitHub Releases](https://github.com/Soviji13/quiz-creator/releases) page and skip straight to [step 3](#3-copy-the-files-to-your-obsidian-vault).

## Prerequisites

Before you start, make sure you have:

- [Obsidian](https://obsidian.md) installed, with restricted mode turned off in **Settings** &rarr; **Community plugins** &rarr; **Turn off restricted mode**.
- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) (v18+ LTS recommended)
- [pnpm](https://pnpm.io/) (the package manager required by this repository)

## 1. Clone the repository

Open a terminal and clone the repository:

```bash
git clone https://github.com/Soviji13/quiz-creator.git
cd quiz-creator
```

## 2. Install dependencies and build the plugin

Install the project dependencies and generate the production files:

```bash
pnpm install
pnpm run build
```

This generates `main.js` and `styles.css` in the project root. Together with `manifest.json`, these are the three files Obsidian needs to load the plugin.

## 3. Copy the files to your Obsidian vault

1. Open your Obsidian vault folder and create the following directory if it doesn't already exist:

```text
<YourVault>/.obsidian/plugins/quiz-creator/
```

> [!note] Hidden folder
> The `.obsidian` folder is hidden by default on macOS, Linux, and Windows. Enable showing hidden files in your file explorer, or create the folder from your terminal.

2. Copy only these three files from the repository into `<YourVault>/.obsidian/plugins/quiz-creator/`:
   - `main.js`
   - `manifest.json`
   - `styles.css`

## 4. Enable the plugin in Obsidian

1. Reload Obsidian (or close and reopen it) so it detects the new plugin.
2. Go to **Settings** &rarr; **Community plugins**.
3. Under **Installed plugins**, find **Quiz Creator** and toggle it on.

Done! You now have **Quiz Creator** installed and ready to use.
