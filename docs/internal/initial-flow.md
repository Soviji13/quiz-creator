# General Flow of Quiz Creator

## How it connects to the plugin

- `esbuild.config.mjs`: defines the entry point (`main.ts`) and processes/compiles everything into `main.js`

- `main.ts`: exports the plugin and overrides `onload()` to run all logic when loaded

- `main.js`: is called by Obsidian when importing the plugin into the application, and Obsidian's plugin manager runs `onload()`

## Flowchart

```mermaid
%%{init: {
  "theme": "base",
  "themeVariables": {
    "primaryColor": "#E7F9FE",
    "primaryTextColor": "#055B70",
    "edgeLabelBackground": "#EDFA8F",
    "lineColor": "#0BC5F4"
  }
}}%%
flowchart TD
A[`quiz` block in Obsidian]

B[main.ts] --> |export| C[QuizCreatorPlugin] --> |extends| D[Plugin from Obsidian]

C --> |"onload()"| E[RegisterQuizProcessor]
A --> |source| E
E --> |source| G[parsequiz]
E --> |creates| F[QuizViewComponent]
G --> |processes view| F
H[useTest] --> |displays results| F
H --> |manages answers view| F
H --> |requests results| I[evaluateChoices]
H --> |requests results| J[evaluateOpenEnded]

 style A fill:#B1E5A4,stroke:#333,stroke-width:2px
```
