import { describe, it, expect } from "vitest";
import { createQuizSession } from "../../services/createQuizSession";
import { QuizStateStorage } from "../../services/quizStateStorage";
import type { ChoiceQuestionBlock, OpenEndedBlock } from "../../types/questions";

function createMemoryStorage() {
  const data = new Map<string, unknown>();

  return {
    data,
    storage: new QuizStateStorage({
      load: (key) => data.get(key) ?? null,
      save: (key, value) => {
        if (value === null) {
          data.delete(key);
        } else {
          data.set(key, structuredClone(value));
        }
      },
    }),
  };
}

describe("createQuizSession", () => {
  const sampleQuiz = `
# ¿Qué es React?
[x] Una biblioteca para interfaces de usuario
[] Una base de datos relacional
---
# Explica el principio SRP
> Cada módulo debe tener una *única* *responsabilidad*
`;

  it("debe parsear las preguntas y devolver un estado inicial limpio si no hay progreso guardado", () => {
    const { storage } = createMemoryStorage();
    const session = createQuizSession(sampleQuiz, "apuntes/react.md", storage);

    expect(session.questions).toHaveLength(2);
    expect(session.initialState).toEqual({
      testSelections: {},
      openEndedSelections: {},
      showResults: false,
    });
  });

  it("debe hidratar el estado guardado al volver a crear la sesión y limpiarlo con clearState", () => {
    const { storage } = createMemoryStorage();
    const sourcePath = "apuntes/arquitectura.md";

    const firstSession = createQuizSession(sampleQuiz, sourcePath, storage);
    const [choiceQuestion, openQuestion] = firstSession.questions as [
      ChoiceQuestionBlock,
      OpenEndedBlock,
    ];
    const selectedChoiceId = choiceQuestion.choices[0]!.id;

    firstSession.saveState({
      testSelections: { [choiceQuestion.id]: [selectedChoiceId] },
      openEndedSelections: { [openQuestion.id]: "Tener una única responsabilidad" },
      showResults: true,
    });

    // Simulamos que Obsidian desmonta y vuelve a montar el bloque
    const hydratedSession = createQuizSession(sampleQuiz, sourcePath, storage);
    expect(hydratedSession.initialState).toEqual({
      testSelections: { [choiceQuestion.id]: [selectedChoiceId] },
      openEndedSelections: { [openQuestion.id]: "Tener una única responsabilidad" },
      showResults: true,
    });

    // Al limpiar, una nueva sesión arranca vacía
    hydratedSession.clearState();
    const clearedSession = createQuizSession(sampleQuiz, sourcePath, storage);
    expect(clearedSession.initialState).toEqual({
      testSelections: {},
      openEndedSelections: {},
      showResults: false,
    });
  });

  it("debe mantener aisladas las sesiones de dos notas distintas con el mismo bloque quiz", () => {
    const { storage } = createMemoryStorage();

    const notesSession = createQuizSession(sampleQuiz, "apuntes/tema1.md", storage);
    const choiceQuestion = notesSession.questions[0] as ChoiceQuestionBlock;

    notesSession.saveState({
      testSelections: { [choiceQuestion.id]: [choiceQuestion.choices[0]!.id] },
      openEndedSelections: {},
      showResults: false,
    });

    const examSession = createQuizSession(sampleQuiz, "examenes/simulacro.md", storage);
    expect(examSession.initialState).toEqual({
      testSelections: {},
      openEndedSelections: {},
      showResults: false,
    });
  });
});
