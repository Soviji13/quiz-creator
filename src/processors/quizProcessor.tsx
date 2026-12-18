/* Pasamos el input del usuario a render  */

import type QuizCreatorPlugin from "../main";
import { MarkdownRenderChild } from "obsidian";
import { parseQuiz } from "../services/parseQuiz";
import type { QuizStateStorage } from "../services/quizStateStorage";
import { createRoot } from "react-dom/client";
import { QuizViewComponent } from "../ui/components/QuizViewComponent";

export function registerQuizProcessor (
  plugin: QuizCreatorPlugin,
  stateStorage: QuizStateStorage
) {
  plugin.registerMarkdownCodeBlockProcessor ("quiz", (source, el, ctx) => {

    const quizQuestions = parseQuiz(source, ctx.sourcePath);

    const root = createRoot(el);
    root.render(
      <QuizViewComponent
        quizQuestions={quizQuestions}
        sourcePath={ctx.sourcePath}
        stateStorage={stateStorage}
      />
    );

    // Desmontar react
    const child = new MarkdownRenderChild(el);
    child.onunload = () => root.unmount();
    ctx.addChild(child);
  });
}