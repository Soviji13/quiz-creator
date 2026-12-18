/* Servicio que orquesta el parseo puro del quiz con su estado persistido */

import type { QuizSession } from "../types/storage";
import { parseQuiz } from "./parseQuiz";
import type { QuizStateStorage } from "./quizStateStorage";

export function createQuizSession(
  source: string,
  sourcePath: string,
  stateStorage: QuizStateStorage
): QuizSession {
  const questions = parseQuiz(source);
  const questionIds = questions.map((question) => question.id);
  const initialState = stateStorage.getBlockState(sourcePath, questionIds);

  return {
    questions,
    initialState,
    saveState: (nextState) => {
      stateStorage.saveBlockState(sourcePath, questionIds, nextState);
    },
    clearState: () => {
      stateStorage.clearBlockState(sourcePath, questionIds);
    },
  };
}
