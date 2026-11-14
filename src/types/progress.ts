export interface PassageProgressDto {
  passageId: number;
  title: string;
  totalWords: number;
  masteredWords: number;
  questionsTotal: number;
  questionsCorrect: number;
}

export interface ProgressDto {
  totalWords: number;
  masteredWords: number;
  questionsAnswered: number;
  questionsCorrect: number;
  passages: PassageProgressDto[];
}
