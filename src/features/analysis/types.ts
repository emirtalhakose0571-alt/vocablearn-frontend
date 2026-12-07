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

export type WeaknessStatus = "INSUFFICIENT_DATA" | "WEAK" | "OK" | "STRONG";

export interface SkillWeaknessDto {
  skillKey: string;
  label: string;
  parentKey: string | null;
  parentLabel: string | null;
  /** 0-100, higher = weaker */
  score: number;
  weakness: number;
  confidence: number;
  status: WeaknessStatus;
  attempts: number;
  correctCount: number;
  incorrectCount: number;
  lastSeenAt: string | null;
  lastWrongAt: string | null;
  children: SkillWeaknessDto[] | null;
}

export interface ConceptWeaknessDto {
  conceptKey: string;
  kind: string;
  term: string;
  meaning: string | null;
  skillKey: string;
  skillLabel: string;
  score: number;
  weakness: number;
  status: WeaknessStatus;
  attempts: number;
  correctCount: number;
  incorrectCount: number;
  dueAt: string | null;
  lastSeenAt: string | null;
}

export interface ConfusionSideDto {
  conceptKey: string;
  term: string;
  meaning: string | null;
  skillLabel: string | null;
}

export interface ConfusionDto {
  kind: string;
  a: ConfusionSideDto;
  b: ConfusionSideDto;
  strength: number;
  count: number;
  aExpectedCount: number;
  bExpectedCount: number;
  lastAt: string;
}
