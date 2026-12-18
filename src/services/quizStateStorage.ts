/* Servicio de persistencia del estado de los quizzes por nota */

import type { UserOpenEndedAnswers, UserTestSelections } from "../types/answers";
import type {
  KeyValueStorageAdapter,
  PersistedNoteQuizState,
  QuizBlockState,
} from "../types/storage";
import { getNoteIdPrefix } from "../utils/hash";

const STORAGE_KEY_PREFIX = "quiz-creator:state:";

function getStorageKey(sourcePath: string): string {
  return `${STORAGE_KEY_PREFIX}${sourcePath.trim()}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isEmptyNoteState(state: PersistedNoteQuizState): boolean {
  return (
    Object.keys(state.testSelections).length === 0 &&
    Object.keys(state.openEndedSelections).length === 0 &&
    state.evaluatedQuestions.length === 0
  );
}

/* Valida y limpia datos leídos del almacenamiento frente a posibles valores corruptos */
function sanitizePersistedState(raw: unknown): PersistedNoteQuizState {
  if (!isRecord(raw)) {
    return {
      testSelections: {},
      openEndedSelections: {},
      evaluatedQuestions: [],
    };
  }

  const testSelections: UserTestSelections = {};
  if (isRecord(raw.testSelections)) {
    for (const [questionId, value] of Object.entries(raw.testSelections)) {
      if (Array.isArray(value)) {
        const validIds = value.filter(
          (item): item is string => typeof item === "string" && item.length > 0
        );
        if (validIds.length > 0) {
          testSelections[questionId] = validIds;
        }
      }
    }
  }

  const openEndedSelections: UserOpenEndedAnswers = {};
  if (isRecord(raw.openEndedSelections)) {
    for (const [questionId, value] of Object.entries(raw.openEndedSelections)) {
      if (typeof value === "string" && value.length > 0) {
        openEndedSelections[questionId] = value;
      }
    }
  }

  const evaluatedQuestions = Array.isArray(raw.evaluatedQuestions)
    ? Array.from(
        new Set(
          raw.evaluatedQuestions.filter(
            (item): item is string => typeof item === "string" && item.length > 0
          )
        )
      )
    : [];

  return {
    testSelections,
    openEndedSelections,
    evaluatedQuestions,
  };
}

function replaceIdPrefix(id: string, oldPrefix: string, newPrefix: string): string {
  return id.startsWith(oldPrefix)
    ? `${newPrefix}${id.slice(oldPrefix.length)}`
    : id;
}

export class QuizStateStorage {
  private readonly adapter: KeyValueStorageAdapter;

  constructor(adapter: KeyValueStorageAdapter) {
    this.adapter = adapter;
  }

  /* Obtiene el estado guardado correspondiente únicamente a las preguntas de un bloque */
  getBlockState(sourcePath: string, questionIds: string[]): QuizBlockState {
    const noteState = sanitizePersistedState(
      this.adapter.load(getStorageKey(sourcePath))
    );
    const evaluatedSet = new Set(noteState.evaluatedQuestions);

    const testSelections: UserTestSelections = {};
    const openEndedSelections: UserOpenEndedAnswers = {};

    for (const questionId of questionIds) {
      const selectedChoices = noteState.testSelections[questionId];
      if (selectedChoices && selectedChoices.length > 0) {
        testSelections[questionId] = [...selectedChoices];
      }

      const openAnswer = noteState.openEndedSelections[questionId];
      if (typeof openAnswer === "string" && openAnswer.length > 0) {
        openEndedSelections[questionId] = openAnswer;
      }
    }

    const showResults =
      questionIds.length > 0 &&
      questionIds.every((questionId) => evaluatedSet.has(questionId));

    return {
      testSelections,
      openEndedSelections,
      showResults,
    };
  }

  /* Actualiza el estado de un bloque conservando el resto de bloques que pueda tener la nota */
  saveBlockState(
    sourcePath: string,
    questionIds: string[],
    blockState: QuizBlockState
  ): void {
    const key = getStorageKey(sourcePath);
    const noteState = sanitizePersistedState(this.adapter.load(key));
    const evaluatedSet = new Set(noteState.evaluatedQuestions);

    for (const questionId of questionIds) {
      const selectedChoices = blockState.testSelections[questionId];
      if (selectedChoices && selectedChoices.length > 0) {
        noteState.testSelections[questionId] = [...selectedChoices];
      } else {
        delete noteState.testSelections[questionId];
      }

      const openAnswer = blockState.openEndedSelections[questionId];
      if (typeof openAnswer === "string" && openAnswer.length > 0) {
        noteState.openEndedSelections[questionId] = openAnswer;
      } else {
        delete noteState.openEndedSelections[questionId];
      }

      if (blockState.showResults) {
        evaluatedSet.add(questionId);
      } else {
        evaluatedSet.delete(questionId);
      }
    }

    noteState.evaluatedQuestions = Array.from(evaluatedSet);

    if (isEmptyNoteState(noteState)) {
      this.adapter.save(key, null);
      return;
    }

    this.adapter.save(key, noteState);
  }

  /* Limpia únicamente las respuestas y corrección de un bloque concreto */
  clearBlockState(sourcePath: string, questionIds: string[]): void {
    this.saveBlockState(sourcePath, questionIds, {
      testSelections: {},
      openEndedSelections: {},
      showResults: false,
    });
  }

  /* Migra claves e IDs deterministas cuando una nota cambia de ruta o nombre */
  renameNoteState(oldPath: string, newPath: string): void {
    const cleanOldPath = oldPath.trim();
    const cleanNewPath = newPath.trim();

    if (!cleanOldPath || !cleanNewPath || cleanOldPath === cleanNewPath) {
      return;
    }

    const oldKey = getStorageKey(cleanOldPath);
    const rawOldState = this.adapter.load(oldKey);
    if (rawOldState === null || rawOldState === undefined) {
      return;
    }

    const oldState = sanitizePersistedState(rawOldState);
    if (isEmptyNoteState(oldState)) {
      this.adapter.save(oldKey, null);
      return;
    }

    const oldPrefix = getNoteIdPrefix(cleanOldPath);
    const newPrefix = getNoteIdPrefix(cleanNewPath);

    const testSelections: UserTestSelections = {};
    for (const [questionId, choiceIds] of Object.entries(oldState.testSelections)) {
      const migratedQuestionId = replaceIdPrefix(questionId, oldPrefix, newPrefix);
      testSelections[migratedQuestionId] = choiceIds.map((choiceId) =>
        replaceIdPrefix(choiceId, oldPrefix, newPrefix)
      );
    }

    const openEndedSelections: UserOpenEndedAnswers = {};
    for (const [questionId, answer] of Object.entries(oldState.openEndedSelections)) {
      const migratedQuestionId = replaceIdPrefix(questionId, oldPrefix, newPrefix);
      openEndedSelections[migratedQuestionId] = answer;
    }

    const evaluatedQuestions = oldState.evaluatedQuestions.map((questionId) =>
      replaceIdPrefix(questionId, oldPrefix, newPrefix)
    );

    this.adapter.save(getStorageKey(cleanNewPath), {
      testSelections,
      openEndedSelections,
      evaluatedQuestions,
    });
    this.adapter.save(oldKey, null);
  }

  /* Elimina todo el estado almacenado de una nota borrada */
  deleteNoteState(sourcePath: string): void {
    const cleanPath = sourcePath.trim();
    if (!cleanPath) {
      return;
    }

    this.adapter.save(getStorageKey(cleanPath), null);
  }
}
