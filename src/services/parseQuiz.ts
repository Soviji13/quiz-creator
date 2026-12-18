/* Transforma el texto del bloque introducido en uno quizBlock */

import { ChoiceAnswer, OpenEndedAnswer } from "../types/answers";
import { ChoiceQuestionBlock, OpenEndedBlock } from "../types/questions";
import { QuizQuestion } from "../types/quiz";
import { generateDeterministicHash, getNoteIdPrefix } from "../utils/hash";
import { escapeRegex } from "../utils/regex";

/**
 * Formato de preguntas esperado:
 * ```
 * # Pregunta tipo test
 * [x] Respuesta correcta
 * [] Respuesta
 * [] Respuesta
 * ? Explicación opcional
 * ---
 * # Pregunta de desarrollo
 * > Respuesta con *palabras clave* que deben ponerse en la respuesta del *usuario*
 * ```
**/

// Fuera de Scope: que la respuesta de desarrollo funcione y/o tenga keywords

// Constantes del quiz global
const QUESTION_INDICATOR = '#';
const INPUT_QUIZ_SEPARATOR = /\r?\n+\s*---\s*\r?\n+\s*/;
const LINE_QUIZ_SEPARATOR = /\r?\n+\s*/;
const EXP_INDICATOR = '?';

// Constantes del tipo test
const TEST_ANSWER_INDICATOR: [string, string] = [`[`, `]`];
const GOOD_TEST_ANSWER_INDICATOR = 'x';

// Constantes del tipo desarrollo
const OPEN_ENDED_ANSWER_INDICATOR = '>';
const KEYWORD_INDICATOR = '*';


/* Función principal */
export function parseQuiz (input: string, sourcePath: string = ""): QuizQuestion[] {

  const output: QuizQuestion[] = [];
  const notePrefix = getNoteIdPrefix(sourcePath);
  const questionOccurrences = new Map<string, number>();

  input = input.trim();
  if (!input) return output;

  // Iteramos sobre cada pregunta
  for (const questionBlock of input.split(INPUT_QUIZ_SEPARATOR)) {

    let question = '';
    let gotQuestion = false;

    let explanation = '';
    let gotExplanation = false;

    let isChoice = false;
    let isOpenEnded = false;

    const choiceAnswers: ChoiceAnswer[] = [];
    let openEndedAnswer: OpenEndedAnswer = {id: '', answer: '', keyWords: []};

    // Iteramos sobre cada línea
    for (let line of questionBlock.split(LINE_QUIZ_SEPARATOR)) {

      line = line.trim();

      // Si es el enunciado
      if (line.startsWith(QUESTION_INDICATOR) && !gotQuestion) {
        question = line.replace(QUESTION_INDICATOR, "").trim();
        gotQuestion = true;

      // Si es la explicación 
      } else if (line.startsWith(EXP_INDICATOR) && !gotExplanation) {
        explanation = line.replace(EXP_INDICATOR, "").trim();
        gotExplanation = true;

      }
      
      // Si es una respuesta tipo test
      else if (!isOpenEnded && line.match(CHOICE_REGEX)) {
        const choiceParsed = createChoice(line.match(CHOICE_REGEX));
        if (choiceParsed) {
          choiceAnswers.push(choiceParsed);
          isChoice = true;
        }

      // Si es una respuesta de desarrollo
      } else if (!isChoice && line.startsWith(OPEN_ENDED_ANSWER_INDICATOR)) {
        const openEndedParsed = createOpenEndedAnswer(line);
        if (openEndedParsed) {
          openEndedAnswer = openEndedParsed;
          isOpenEnded = true;
        }
      }
    }

    // Construimos la pregunta
    if (gotExplanation && gotQuestion) {
      addToQuiz (isOpenEnded, isChoice, openEndedAnswer, choiceAnswers, output, question, notePrefix, questionOccurrences, explanation);
    } else if (gotQuestion) {
      addToQuiz (isOpenEnded, isChoice, openEndedAnswer, choiceAnswers, output, question, notePrefix, questionOccurrences);
    }
  }

  return output;
}





/* Constante auxiliar para devolver los marcadores de tests correctos y no correctos */
const CHOICE_REGEX = (() => {
  const [open, close] = TEST_ANSWER_INDICATOR;
  const safeOpen = escapeRegex(open);
  const safeClose = escapeRegex(close);
  const safeMarker = escapeRegex(GOOD_TEST_ANSWER_INDICATOR);

  /**
   * [0] -> Línea completa que conicidió
   * [1] -> true si hay 'x'
   * [2] -> Texto de la opción 
   * */ 
  return new RegExp(`^\\s*${safeOpen}\\s*(${safeMarker})?\\s*${safeClose}\\s*(.+)$`, 'i');
})();

/* Constante auxiliar para devolver las palabras clave */
const KEYWORDS_REGEX = (() => {
  const safeMarker = escapeRegex(KEYWORD_INDICATOR);

  /**
   * [0] -> Línea completa que coincidió
   * [1] -> Palabras clave
   */

  return new RegExp(`${safeMarker}([^${safeMarker}]*)${safeMarker}`, `g`);
})();



/* Función auxiliar para almacenar las elecciones de un tipo test */
const createChoice = (input: RegExpMatchArray | null) => {

  if (!input) return null; 

  if (input[2]) {
    const choice: ChoiceAnswer = {
      id: "",
      correct: input[1] ? true : false,
      text: input[2]
    };

    return choice;
  } else {
    return null;
  }
};



/* Función auxiliar para registrar una respuesta de desarrollo */
const createOpenEndedAnswer = (input: string) => {

  // Limpiamos el texto
  const openEndedText = input.replace(OPEN_ENDED_ANSWER_INDICATOR, '').replaceAll(KEYWORD_INDICATOR, '').trim();

  // Obtenemos las palabras clave
  let keyWords: string[] = [];
  const regexKeyWords = input.matchAll(KEYWORDS_REGEX);

  if (regexKeyWords) {
    keyWords = Array.from(regexKeyWords, (kw) => kw[1]?.trim()).filter((kw): kw is string => Boolean(kw));
  }

  if (openEndedText) {
    const answer: OpenEndedAnswer = {
      id: "",
      answer: openEndedText,
      keyWords: keyWords
    };
    return answer;   
  }
  return null;
};



/* Función auxiliar para obtener la clave única determinista de cada pregunta */
function buildQuestionContentKey(
  type: "choice" | "open-ended",
  question: string,
  questionOccurrences: Map<string, number>
): string {
  const baseKey = `${type}::${question}`;
  const occurrence = questionOccurrences.get(baseKey) ?? 0;
  questionOccurrences.set(baseKey, occurrence + 1);
  return `${baseKey}::${occurrence}`;
}

/* Función auxiliar para añadir una pregunta del tipo que sea al quiz */
function addToQuiz (
  isOpenEnded: boolean, 
  isChoice: boolean, 
  openEndedAnswer: OpenEndedAnswer, 
  choiceAnswers: ChoiceAnswer[], 
  quiz: QuizQuestion[],
  question: string,
  notePrefix: string,
  questionOccurrences: Map<string, number>,
  explanation?: string
): void {

  // Si es multiopción
  if (choiceAnswers.length > 0 && !isOpenEnded && isChoice) {
    const questionContentKey = buildQuestionContentKey("choice", question, questionOccurrences);
    const deterministicChoices: ChoiceAnswer[] = choiceAnswers.map((choice, index) => ({
      ...choice,
      id: `${notePrefix}c-${generateDeterministicHash(`${questionContentKey}::${index}::${choice.text}`)}`,
    }));

    const choiceBlock: ChoiceQuestionBlock = {
      id: `${notePrefix}q-${generateDeterministicHash(questionContentKey)}`,
      question: question,
      choices: deterministicChoices,
      type: 'choice'
    };

    if (explanation) choiceBlock.explanation = explanation;
    
    quiz.push(choiceBlock);

  // Si es de desarrollo
  } else if (isOpenEnded && openEndedAnswer.answer) {
    const questionContentKey = buildQuestionContentKey("open-ended", question, questionOccurrences);

    const openEndedBlock: OpenEndedBlock = {
      id: `${notePrefix}q-${generateDeterministicHash(questionContentKey)}`,
      question: question,
      correctAnswer: {
        ...openEndedAnswer,
        id: `${notePrefix}a-${generateDeterministicHash(`${questionContentKey}::${openEndedAnswer.answer}`)}`,
      },
      type: 'open-ended'
    }

    if (explanation) openEndedBlock.explanation = explanation;

    quiz.push(openEndedBlock);
  }
} 