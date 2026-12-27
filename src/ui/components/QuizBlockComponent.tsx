import React from "react";

export interface TestBlockProps {
  question: string;
  explanation?: string;
  warning?: string;
  showResults: boolean;
  children: React.ReactNode;
}

export function QuizBlockComponent ({question, children, showResults, explanation, warning}: TestBlockProps) {
  return (
    <div className="quiz-creator-quiz-block">
      <p style={{fontWeight: 600}}>{question}</p>
      {warning && <p className="quiz-creator-warning">{warning}</p>}
      <div>
        {children}
      </div>
      {showResults && explanation && 
      <details className="quiz-creator-explanation">
        <summary><em>Ver explicación / consejo:</em></summary>
        <p><em>{explanation}</em></p>
      </details>
      }
    </div>
  )
}