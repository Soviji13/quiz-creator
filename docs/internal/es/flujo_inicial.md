# Flujo General de Quiz Creator

## Cómo se conecta al plugin

- `esbuild.config.mjs`: se define el entrypoint (`main.ts`) y procesa/traduce todo en `main.js`

- `main.ts`: exporta plugin y sobreescribe `onload()` para ejecutar toda la lógica al ser cargado

- `main.js`: es llamado por Obsidian al importar el plugin en la aplicación y el gestor de Plugins de Obsidian ejecuta `onload()`

## Diagrama de flujo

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
A[Bloque `quiz` en Obsidian]

B[main.ts] --> |export| C[QuizCreatorPlugin] --> |extends| D[Plugin from Obsidian]

C --> |"onload()"| E[RegisterQuizProcessor]
A --> |source| E
E --> |source| G[parsequiz]
E --> |crea| F[QuizViewComponent]
G --> |se procesa vista| F
H[useTest] --> |muestra resultados| F
H --> |gestiona vista de las respuestas| F
H --> |solicita resultados| I[evaluateChoices] 
H --> |solicita resultados| J[evaluateOpenEnded] 

 style A fill:#B1E5A4,stroke:#333,stroke-width:2px
```