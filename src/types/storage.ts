import type { UserOpenEndedAnswers, UserTestSelections } from "./answers";

/* Estado de un bloque quiz concreto en la interfaz */
export interface QuizBlockState {
  testSelections: UserTestSelections;
  openEndedSelections: UserOpenEndedAnswers;
  showResults: boolean;
}

/* Estructura persistida por cada nota en el almacenamiento del vault */
export interface PersistedNoteQuizState {
  testSelections: UserTestSelections;
  openEndedSelections: UserOpenEndedAnswers;
  evaluatedQuestions: string[];
}

/* Adaptador clave-valor desacoplado de Obsidian */
export interface KeyValueStorageAdapter {
  load: (key: string) => unknown;
  save: (key: string, data: unknown) => void;
}
