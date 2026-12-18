/* Funciones que conectan la interfaz con la evaluación y la sesión del quiz */

import { useEffect, useRef, useState } from "react";
import { Result } from "../../types/results";
import { ChoiceQuestionBlock, OpenEndedBlock } from "../../types/questions";
import { evaluateChoices } from "../../services/evaluateChoices";
import { OVER_SCORE } from "../../constants";
import type { UserOpenEndedAnswers, UserTestSelections } from "../../types/answers";
import type { QuizBlock } from "../../types/quiz";
import type { QuizBlockState, QuizSession } from "../../types/storage";
import { evaluateOpenEnded } from "../../services/evaluateOpenEnded";

const OPEN_ENDED_SAVE_DEBOUNCE_MS = 300;

const EMPTY_BLOCK_STATE: QuizBlockState = {
  testSelections: {},
  openEndedSelections: {},
  showResults: false,
};

function evaluateQuizQuestions(
  quizQuestions: QuizBlock[],
  testSelections: UserTestSelections,
  openEndedSelections: UserOpenEndedAnswers
): { quizResult: Result; score: number } {
  const testQuestions: ChoiceQuestionBlock[] = quizQuestions.filter(
    (q): q is ChoiceQuestionBlock => q.type === "choice"
  );
  const choicesResults = evaluateChoices(testQuestions, testSelections);

  const openEndedQuestions: OpenEndedBlock[] = quizQuestions.filter(
    (q): q is OpenEndedBlock => q.type === "open-ended"
  );
  const openEndedResults = evaluateOpenEnded(openEndedQuestions, openEndedSelections);

  const correctCount = choicesResults.correctCount + openEndedResults.correctCount;
  const totalQuestions = choicesResults.totalQuestions + openEndedResults.totalQuestions;
  const score =
    totalQuestions > 0
      ? Number(((correctCount / totalQuestions) * OVER_SCORE).toFixed(2))
      : 0;

  return {
    quizResult: {
      totalQuestions,
      correctCount,
    },
    score,
  };
}

export function useTest(session?: QuizSession) {
  const initialState = session?.initialState ?? EMPTY_BLOCK_STATE;

  const [initialEvaluation] = useState(() =>
    initialState.showResults
      ? evaluateQuizQuestions(
          session?.questions ?? [],
          initialState.testSelections,
          initialState.openEndedSelections
        )
      : { quizResult: { totalQuestions: 0, correctCount: 0 }, score: 0 }
  );

  // Tipo test
  const [testSelections, setTestSelections] = useState<UserTestSelections>(
    initialState.testSelections
  );

  // Tipo abierta
  const [openEndedSelections, setOpenEndedSelections] = useState<UserOpenEndedAnswers>(
    initialState.openEndedSelections
  );

  const [showResults, setShowResults] = useState<boolean>(initialState.showResults);
  const [quizResult, setQuizResult] = useState<Result>(initialEvaluation.quizResult);
  const [score, setScore] = useState<number>(initialEvaluation.score);

  const latestStateRef = useRef<QuizBlockState>(initialState);
  const debounceTimerRef = useRef<number | null>(null);
  const hasPendingSaveRef = useRef<boolean>(false);

  const cancelPendingSave = () => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    hasPendingSaveRef.current = false;
  };

  const persistImmediately = (nextState: QuizBlockState) => {
    cancelPendingSave();
    latestStateRef.current = nextState;
    session?.saveState(nextState);
  };

  const scheduleDebouncedPersist = (nextState: QuizBlockState) => {
    latestStateRef.current = nextState;

    if (!session) {
      return;
    }

    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }

    hasPendingSaveRef.current = true;
    debounceTimerRef.current = window.setTimeout(() => {
      debounceTimerRef.current = null;
      hasPendingSaveRef.current = false;
      session.saveState(latestStateRef.current);
    }, OPEN_ENDED_SAVE_DEBOUNCE_MS);
  };

  // Asegura que no se pierda texto pendiente de debounce al desmontar el bloque
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }

      if (hasPendingSaveRef.current && session) {
        hasPendingSaveRef.current = false;
        session.saveState(latestStateRef.current);
      }
    };
  }, [session]);

  /* Marcar o desmarcar tipo test */
  const toggleTestAnswer = (answerId: string, questionId: string) => {
    const selectedAnswers = latestStateRef.current.testSelections[questionId] ?? [];

    // Si la pregunta ya contenía a la respuesta, la quitamos. En caso contrario, la añadimos
    const updatedSelectedAnswers = selectedAnswers.includes(answerId)
      ? selectedAnswers.filter((id) => answerId !== id)
      : [...selectedAnswers, answerId];

    const nextTestSelections: UserTestSelections = {
      ...latestStateRef.current.testSelections,
      [questionId]: updatedSelectedAnswers,
    };

    setTestSelections(nextTestSelections);
    persistImmediately({
      ...latestStateRef.current,
      testSelections: nextTestSelections,
    });
  };

  /* Ir actualizando los valores de los inputs de preguntas abiertas */
  const updateOpenEndedSelection = (questionId: string, input: string) => {
    const nextOpenEndedSelections: UserOpenEndedAnswers = {
      ...latestStateRef.current.openEndedSelections,
      [questionId]: input,
    };

    setOpenEndedSelections(nextOpenEndedSelections);
    scheduleDebouncedPersist({
      ...latestStateRef.current,
      openEndedSelections: nextOpenEndedSelections,
    });
  };

  /* Obtener resultados globales */
  const getResults = (questionsToEvaluate: QuizBlock[]) => {
    const evaluation = evaluateQuizQuestions(
      questionsToEvaluate,
      latestStateRef.current.testSelections,
      latestStateRef.current.openEndedSelections
    );

    setShowResults(true);
    setQuizResult(evaluation.quizResult);
    setScore(evaluation.score);

    persistImmediately({
      ...latestStateRef.current,
      showResults: true,
    });
  };

  /* Limpiar vistas y estado persistido del bloque */
  const clearSelections = () => {
    cancelPendingSave();
    latestStateRef.current = EMPTY_BLOCK_STATE;

    setTestSelections({});
    setOpenEndedSelections({});
    setQuizResult({ totalQuestions: 0, correctCount: 0 });
    setScore(0);
    setShowResults(false);

    session?.clearState();
  };

  return {
    toggleTestAnswer,
    updateOpenEndedSelection,
    testSelections,
    openEndedSelections,
    clearSelections,
    getResults,
    showResults,
    quizResult,
    score,
  };
}
