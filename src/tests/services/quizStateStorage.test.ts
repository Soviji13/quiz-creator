import { describe, it, expect } from "vitest";
import { parseQuiz } from "../../services/parseQuiz";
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

describe("QuizStateStorage - lectura inicial y saneamiento", () => {
  it("debe devolver un estado vacío cuando no hay datos guardados para la nota", () => {
    const { storage } = createMemoryStorage();

    expect(storage.getBlockState("notas/tema1.md", ["q1", "q2"])).toEqual({
      testSelections: {},
      openEndedSelections: {},
      showResults: false,
    });
  });

  it("debe tolerar datos corruptos o malformados en el almacenamiento sin lanzar errores", () => {
    const { data, storage } = createMemoryStorage();

    data.set("quiz-creator:state:notas/corrupta.md", "no-es-un-objeto");
    expect(storage.getBlockState("notas/corrupta.md", ["q1"])).toEqual({
      testSelections: {},
      openEndedSelections: {},
      showResults: false,
    });

    data.set("quiz-creator:state:notas/parcial.md", {
      testSelections: {
        q1: ["c1", 42, "", null],
        q2: "no-es-array",
        q3: [],
      },
      openEndedSelections: {
        q1: "respuesta válida",
        q2: "",
        q3: 123,
      },
      evaluatedQuestions: ["q1", "q1", "", 99],
    });

    expect(storage.getBlockState("notas/parcial.md", ["q1", "q2", "q3"])).toEqual({
      testSelections: { q1: ["c1"] },
      openEndedSelections: { q1: "respuesta válida" },
      showResults: false,
    });
  });
});

describe("QuizStateStorage - guardado, re-renderizado y limpieza", () => {
  it("debe persistir respuestas tipo test, desarrollo y showResults entre re-renderizados", () => {
    const { storage } = createMemoryStorage();
    const sourcePath = "asignaturas/is/tema1.md";
    const markdown = `
# ¿Qué principio evita sobreingeniería?
[x] YAGNI
[] Singleton
---
# Define cohesión
> Grado en que los elementos de un *módulo* pertenecen *juntos*
`;

    // Primer renderizado
    const firstRender = parseQuiz(markdown, sourcePath) as [ChoiceQuestionBlock, OpenEndedBlock];
    const firstIds = firstRender.map((q) => q.id);
    const chosenChoiceId = firstRender[0].choices[0]!.id;

    storage.saveBlockState(sourcePath, firstIds, {
      testSelections: { [firstRender[0].id]: [chosenChoiceId] },
      openEndedSelections: { [firstRender[1].id]: "Elementos de un módulo juntos" },
      showResults: true,
    });

    // Segundo renderizado (tras salir del modo edición o reiniciar Obsidian)
    const secondRender = parseQuiz(markdown, sourcePath) as [ChoiceQuestionBlock, OpenEndedBlock];
    const restored = storage.getBlockState(
      sourcePath,
      secondRender.map((q) => q.id)
    );

    expect(restored).toEqual({
      testSelections: { [secondRender[0].id]: [secondRender[0].choices[0]!.id] },
      openEndedSelections: { [secondRender[1].id]: "Elementos de un módulo juntos" },
      showResults: true,
    });
  });

  it("debe aislar el estado de preguntas idénticas situadas en notas distintas", () => {
    const { storage } = createMemoryStorage();
    const markdown = `
# ¿Capital de Francia?
[x] París
[] Lyon
`;

    const noteAQuestions = parseQuiz(markdown, "geografia/tema1.md") as ChoiceQuestionBlock[];
    const noteBQuestions = parseQuiz(markdown, "geografia/repaso.md") as ChoiceQuestionBlock[];

    storage.saveBlockState(
      "geografia/tema1.md",
      noteAQuestions.map((q) => q.id),
      {
        testSelections: { [noteAQuestions[0]!.id]: [noteAQuestions[0]!.choices[0]!.id] },
        openEndedSelections: {},
        showResults: true,
      }
    );

    expect(
      storage.getBlockState(
        "geografia/repaso.md",
        noteBQuestions.map((q) => q.id)
      )
    ).toEqual({
      testSelections: {},
      openEndedSelections: {},
      showResults: false,
    });
  });

  it("debe mantener independientes varios bloques quiz dentro de la misma nota al limpiar uno de ellos", () => {
    const { data, storage } = createMemoryStorage();
    const sourcePath = "apuntes/nota-con-dos-quizzes.md";

    const block1 = parseQuiz("# Pregunta bloque 1\n[x] Sí\n[] No", sourcePath) as ChoiceQuestionBlock[];
    const block2 = parseQuiz("# Pregunta bloque 2\n> Respuesta *clave*", sourcePath) as OpenEndedBlock[];

    const block1Ids = block1.map((q) => q.id);
    const block2Ids = block2.map((q) => q.id);

    storage.saveBlockState(sourcePath, block1Ids, {
      testSelections: { [block1[0]!.id]: [block1[0]!.choices[0]!.id] },
      openEndedSelections: {},
      showResults: true,
    });

    storage.saveBlockState(sourcePath, block2Ids, {
      testSelections: {},
      openEndedSelections: { [block2[0]!.id]: "Mi respuesta clave" },
      showResults: false,
    });

    // Limpiamos solo el bloque 1
    storage.clearBlockState(sourcePath, block1Ids);

    expect(storage.getBlockState(sourcePath, block1Ids)).toEqual({
      testSelections: {},
      openEndedSelections: {},
      showResults: false,
    });

    expect(storage.getBlockState(sourcePath, block2Ids)).toEqual({
      testSelections: {},
      openEndedSelections: { [block2[0]!.id]: "Mi respuesta clave" },
      showResults: false,
    });

    // Al limpiar también el bloque 2, la clave completa debe borrarse del almacenamiento
    storage.clearBlockState(sourcePath, block2Ids);
    expect(data.has(`quiz-creator:state:${sourcePath}`)).toBe(false);
  });

  it("debe desbloquear showResults si el usuario añade una pregunta nueva a un bloque ya evaluado, conservando respuestas previas", () => {
    const { storage } = createMemoryStorage();
    const sourcePath = "notas/ampliable.md";

    const initialQuiz = parseQuiz("# Pregunta 1\n[x] A\n[] B", sourcePath) as ChoiceQuestionBlock[];
    storage.saveBlockState(
      sourcePath,
      initialQuiz.map((q) => q.id),
      {
        testSelections: { [initialQuiz[0]!.id]: [initialQuiz[0]!.choices[0]!.id] },
        openEndedSelections: {},
        showResults: true,
      }
    );

    const expandedQuiz = parseQuiz(
      "# Pregunta 1\n[x] A\n[] B\n---\n# Pregunta 2 nueva\n[x] C\n[] D",
      sourcePath
    ) as ChoiceQuestionBlock[];

    const restored = storage.getBlockState(
      sourcePath,
      expandedQuiz.map((q) => q.id)
    );

    expect(restored.testSelections[expandedQuiz[0]!.id]).toEqual([
      expandedQuiz[0]!.choices[0]!.id,
    ]);
    expect(restored.showResults).toBe(false);
  });
});

describe("QuizStateStorage - renombrado y borrado de notas", () => {
  it("debe migrar las respuestas y los ids deterministas cuando se renombra o mueve una nota", () => {
    const { data, storage } = createMemoryStorage();
    const oldPath = "borradores/quiz.md";
    const newPath = "temario/tema-final.md";
    const markdown = `
# Pregunta test
[x] Correcta
[] Incorrecta
---
# Pregunta abierta
> Texto con *palabra*
`;

    const parsedOld = parseQuiz(markdown, oldPath) as [ChoiceQuestionBlock, OpenEndedBlock];
    storage.saveBlockState(
      oldPath,
      parsedOld.map((q) => q.id),
      {
        testSelections: { [parsedOld[0].id]: [parsedOld[0].choices[1]!.id] },
        openEndedSelections: { [parsedOld[1].id]: "Mi texto con palabra" },
        showResults: true,
      }
    );

    storage.renameNoteState(oldPath, newPath);

    expect(data.has(`quiz-creator:state:${oldPath}`)).toBe(false);

    const parsedNew = parseQuiz(markdown, newPath) as [ChoiceQuestionBlock, OpenEndedBlock];
    const restoredAfterRename = storage.getBlockState(
      newPath,
      parsedNew.map((q) => q.id)
    );

    expect(restoredAfterRename).toEqual({
      testSelections: { [parsedNew[0].id]: [parsedNew[0].choices[1]!.id] },
      openEndedSelections: { [parsedNew[1].id]: "Mi texto con palabra" },
      showResults: true,
    });
  });

  it("debe ignorar renombrados vacíos, hacia la misma ruta o de notas sin estado", () => {
    const { data, storage } = createMemoryStorage();

    storage.renameNoteState("", "nueva.md");
    storage.renameNoteState("misma.md", "misma.md");
    storage.renameNoteState("inexistente.md", "otra.md");
    expect(data.size).toBe(0);

    // Si había basura vacía bajo la clave antigua, la limpia sin crear clave nueva
    data.set("quiz-creator:state:vacia.md", {});
    storage.renameNoteState("vacia.md", "destino.md");
    expect(data.has("quiz-creator:state:vacia.md")).toBe(false);
    expect(data.has("quiz-creator:state:destino.md")).toBe(false);

    // Si algún id no lleva el prefijo antiguo, lo conserva intacto al migrar
    data.set("quiz-creator:state:legacy.md", {
      testSelections: { "custom-q": ["custom-c"] },
    });
    storage.renameNoteState("legacy.md", "legacy-new.md");
    expect(storage.getBlockState("legacy-new.md", ["custom-q"])).toEqual({
      testSelections: { "custom-q": ["custom-c"] },
      openEndedSelections: {},
      showResults: false,
    });
  });

  it("debe eliminar el estado almacenado cuando se borra una nota e ignorar rutas vacías", () => {
    const { data, storage } = createMemoryStorage();
    const sourcePath = "notas/borrar.md";
    const parsed = parseQuiz("# Pregunta\n[x] Opción", sourcePath) as ChoiceQuestionBlock[];

    storage.saveBlockState(
      sourcePath,
      parsed.map((q) => q.id),
      {
        testSelections: { [parsed[0]!.id]: [parsed[0]!.choices[0]!.id] },
        openEndedSelections: {},
        showResults: false,
      }
    );

    expect(data.has(`quiz-creator:state:${sourcePath}`)).toBe(true);

    storage.deleteNoteState("   ");
    expect(data.has(`quiz-creator:state:${sourcePath}`)).toBe(true);

    storage.deleteNoteState(sourcePath);
    expect(data.has(`quiz-creator:state:${sourcePath}`)).toBe(false);
  });
});
