# Arquitectura

**Quiz Creator** es un plugin comunitario de Obsidian escrito en TypeScript y React. Intercepta bloques de código `quiz` en notas Markdown, los analiza para convertirlos en preguntas estructuradas y renderiza un quiz interactivo con evaluación automática y explicaciones.

## Visión general y ciclo de vida del plugin

- **Punto de entrada**: `src/main.ts` exporta `QuizCreatorPlugin`, que extiende la clase `Plugin` de Obsidian.
- **Inicialización (`onload`)**: Mantiene el arranque ligero llamando a `registerQuizProcessor(this)` desde `src/processors/quizProcessor.tsx`.
- **Integración con bloques de código Markdown**: `registerQuizProcessor` llama a `plugin.registerMarkdownCodeBlockProcessor('quiz', ...)`. Cada vez que Obsidian renderiza un bloque de código `quiz`:
  1. El texto en bruto del bloque se analiza con `parseQuiz(source)`.
  2. Se crea una raíz de React en el elemento contenedor (`createRoot(el)`) y se renderiza `<QuizViewComponent quizQuestions={quizQuestions} />`.
  3. Se registra un `MarkdownRenderChild` mediante `ctx.addChild(child)` con `child.onunload = () => root.unmount()`, garantizando que React limpie correctamente los recursos cuando la nota o el bloque se descarga.
- **Compatibilidad de plataformas**: `manifest.json` establece `"isDesktopOnly": false`, por lo que el plugin está pensado tanto para Obsidian en escritorio como en móvil (versión mínima de la aplicación `1.14.4`).

## Estructura del proyecto

```text
quiz-creator/
├── src/
│   ├── main.ts                        # Punto de entrada del plugin y ciclo de vida (onload)
│   ├── constants.ts                   # Constantes compartidas (OVER_SCORE)
│   ├── processors/
│   │   └── quizProcessor.tsx          # Procesador de bloques de código `quiz` de Obsidian y puente de ciclo de vida con React
│   ├── services/                      # Lógica de dominio pura (sin dependencias de Obsidian ni de React)
│   │   ├── parseQuiz.ts               # Analiza la sintaxis en bruto del bloque `quiz` y devuelve QuizQuestion[]
│   │   ├── evaluateChoices.ts         # Evalúa respuestas de opción múltiple (tipo test)
│   │   └── evaluateOpenEnded.ts       # Evalúa respuestas abiertas mediante coincidencia de palabras clave
│   ├── types/                         # Interfaces de dominio y alias de tipos en TypeScript
│   │   ├── quiz.ts                    # QuizBlock, QuizQuestion, QuizResult
│   │   ├── questions.ts               # ChoiceQuestionBlock, OpenEndedBlock
│   │   ├── answers.ts                 # ChoiceAnswer, OpenEndedAnswer y mapas de respuestas del usuario
│   │   └── results.ts                 # Result
│   ├── ui/
│   │   ├── components/
│   │   │   ├── QuizViewComponent.tsx       # Contenedor principal del quiz, acciones y resumen de puntuación
│   │   │   ├── QuizBlockComponent.tsx      # Contenedor de cada pregunta y explicación desplegable
│   │   │   ├── TestAnswerComponent.tsx     # Opción seleccionable para preguntas tipo test
│   │   │   └── OpenEndedAnswerComponent.tsx # Campo textarea y resaltado de palabras clave en la respuesta esperada
│   │   └── hooks/
│   │       └── useQuiz.ts             # Hook `useTest` que gestiona selecciones, resultados y puntuación
│   ├── styles/                        # CSS modular empaquetado en styles.css
│   │   ├── index.css                  # Punto de entrada de estilos que importa todos los módulos
│   │   ├── buttons.css
│   │   ├── quiz-block.css
│   │   ├── test-answer.css
│   │   └── openEnded-answers.css
│   ├── utils/
│   │   └── regex.ts                   # Helper `escapeRegex` para el parser y el resaltado de palabras clave
│   └── tests/
│       └── services/                  # Tests unitarios con Vitest para el parser y los evaluadores
│           ├── parseQuiz.test.ts
│           ├── evaluateChoices.test.ts
│           └── evaluateOpenEnded.test.ts
├── docs/                              # Sitio de documentación con VitePress
│   ├── .vitepress/config.ts           # Configuración de VitePress (idiomas EN y ES)
│   ├── index.md                       # Páginas de documentación en inglés
│   ├── installation/
│   │   ├── brat.md                    # Instalación recomendada mediante BRAT
│   │   └── manual.md                  # Instalación manual desde el código fuente
│   ├── create-your-first-quiz.md
│   ├── es/                            # Páginas de documentación en español
│   ├── images/                        # Capturas de pantalla de la documentación
│   └── internal/
│       ├── architecture.md            # Guía técnica de arquitectura en inglés
│       ├── initial-flow.md            # Flujo general inicial y diagrama Mermaid en inglés
│       └── es/
│           ├── architecture.md        # Esta guía técnica de arquitectura en español
│           └── flujo_inicial.md       # Flujo general inicial y diagrama Mermaid en español
└── .github/workflows/                 # CI/CD y automatizaciones del repositorio
    ├── ci.yml                         # Lint, tests con cobertura (Codecov) y build
    ├── deploy-docs.yml                # Compila y despliega la documentación de VitePress en GitHub Pages
    ├── release.yml                    # Validación de etiquetas, atestación de procedencia y borrador de release
    ├── labeler.yml                    # Etiquetado automático de PRs
    └── release-drafter.yml            # Notas automáticas de borrador de release en los pushes a main
```

## Flujo principal de datos

Cada bloque de código `quiz` sigue un flujo unidireccional desde el texto Markdown hasta los resultados evaluados:

```text
Bloque de código `quiz` de Obsidian (cadena Markdown en bruto)
  │
  ▼
src/processors/quizProcessor.tsx (`registerQuizProcessor`)
  │  Pasa el texto en bruto del bloque al parser y monta la raíz de React
  ▼
src/services/parseQuiz.ts (`parseQuiz`)
  │  Divide los bloques por `---`, analiza `#` pregunta, `?` explicación,
  │  `[x]` / `[]` opciones, o `>` respuesta abierta con `*palabras clave*`
  │  Produce `QuizQuestion[]` (`ChoiceQuestionBlock | OpenEndedBlock`)
  ▼
src/ui/components/QuizViewComponent.tsx + src/ui/hooks/useQuiz.ts (`useTest`)
  │  Renderiza `QuizBlockComponent` con `TestAnswerComponent`
  │  o `OpenEndedAnswerComponent`; mantiene `testSelections` y `openEndedSelections`
  ▼
Evaluación al comprobar (`getResults` en `useTest`)
  ├── src/services/evaluateChoices.ts (`evaluateChoices`)
  │     Puntúa cada pregunta tipo test de forma proporcional cuando la cantidad seleccionada <= cantidad correcta
  └── src/services/evaluateOpenEnded.ts (`evaluateOpenEnded`)
        Puntúa cada pregunta abierta según la fracción de palabras clave coincidentes (sin distinguir mayúsculas/minúsculas)
  ▼
Resultados y retroalimentación en la UI
  - Combina `correctCount` y `totalQuestions`, escalando la nota a `OVER_SCORE` (10)
  - Bloquea las entradas y muestra la retroalimentación visual:
    - `TestAnswerComponent`: resalta bordes de respuestas correctas/incorrectas
    - `OpenEndedAnswerComponent`: muestra la respuesta esperada con palabras clave acertadas/faltantes
    - `QuizBlockComponent`: muestra la explicación desplegable opcional
```

### Separación de responsabilidades

- **Frontera con Obsidian (`src/main.ts`, `src/processors/`)**: Es la única capa acoplada a la API de Obsidian (`Plugin`, `MarkdownRenderChild`).
- **Servicios de dominio (`src/services/`, `src/types/`, `src/utils/`)**: Módulos puros de TypeScript sin dependencias de Obsidian ni del DOM, lo que permite probarlos directamente con tests unitarios en Vitest.
- **Capa de UI (`src/ui/`, `src/styles/`)**: Componentes de React y el hook de estado `useTest` que renderizan las preguntas analizadas y delegan la puntuación en `src/services/`.

## Compilación y empaquetado

`esbuild.config.mjs` compila el plugin utilizando dos contextos de esbuild en paralelo:

1. **Paquete JavaScript**: Compila `src/main.ts` al archivo `main.js` en la raíz (CommonJS, `es2021`), manteniendo como externos `obsidian`, `electron`, los paquetes de CodeMirror y los módulos integrados de Node.
2. **Paquete de estilos**: Empaqueta `src/styles/index.css` (y sus archivos CSS importados con `@import`) en el archivo `styles.css` de la raíz.

En producción (`pnpm run build`), primero se ejecuta la comprobación de tipos de TypeScript (`tsc -noEmit -skipLibCheck`), seguida de la salida minificada de esbuild sin sourcemaps en línea. Los archivos generados (`main.js`, `styles.css`) no se suben a git; se adjuntan a las Releases de GitHub junto con `manifest.json` mediante `.github/workflows/release.yml`.

## Stack tecnológico

| Tecnología | Rol |
| --- | --- |
| [TypeScript](https://www.typescriptlang.org/) | Lógica del plugin con tipado seguro e integración con Obsidian |
| [React](https://react.dev/) | Componentes de UI interactivos del quiz |
| [Obsidian API](https://docs.obsidian.md/) | Procesamiento de bloques de código Markdown y ciclo de vida del plugin |
| [esbuild](https://esbuild.github.io/) | Empaquetado rápido en `main.js` y `styles.css` |
| [pnpm](https://pnpm.io/) | Gestión de paquetes estricta y rápida |
| [Vitest](https://vitest.dev/) | Tests unitarios e informes de cobertura (`@vitest/coverage-v8`) |
| [ESLint](https://eslint.org/) & [eslint-plugin-obsidianmd](https://github.com/obsidianmd/eslint-plugin) | Linting de código y cumplimiento de las guías de plugins de Obsidian |
| [VitePress](https://vitepress.dev/) | Generador del sitio de documentación |

## Comandos de desarrollo

Todos los scripts están definidos en `package.json` y se ejecutan con `pnpm`:

| Comando | Descripción |
| --- | --- |
| `pnpm install` | Instala las dependencias del proyecto |
| `pnpm dev` | Compila `main.js` y `styles.css` en modo observación (watch) con sourcemaps en línea |
| `pnpm run build` | Ejecuta la comprobación de tipos de TypeScript y compila los paquetes minificados de producción |
| `pnpm run lint` | Ejecuta las comprobaciones de ESLint en todo el repositorio |
| `pnpm test` | Ejecuta una vez la suite de tests unitarios de Vitest |
| `pnpm run test:watch` | Ejecuta Vitest en modo observación (watch) |
| `pnpm run test:coverage` | Ejecuta los tests unitarios con informes de cobertura V8 |
| `pnpm docs:dev` | Inicia el servidor local de documentación de VitePress |
| `pnpm docs:build` | Compila el sitio estático de documentación con VitePress |
| `pnpm docs:preview` | Previsualiza localmente el sitio de documentación compilado con VitePress |
| `pnpm run version` | Actualiza las versiones en `manifest.json` y `versions.json` mediante `version-bump.mjs` |
