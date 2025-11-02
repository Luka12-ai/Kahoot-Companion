
export interface KahootMedia {
  url: string;
  [key: string]: any;
}

export interface KahootChoice {
  answer: string;
  correct: boolean;
  media?: KahootMedia[];
}

export interface KahootQuestion {
  title: string;
  choices: KahootChoice[];
  media?: KahootMedia[];
  [key: string]: any;
}

export interface KahootAnswerItem {
  question: KahootQuestion;
  [key: string]: any;
}

export interface QuestionAnswer {
  questionTitle: string;
  correctAnswer: string;
}
