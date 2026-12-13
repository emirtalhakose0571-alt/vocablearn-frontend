/** JSON shapes of /api/adaptive (backend: com.vocablearn.adaptive.dto). */

export type AdaptiveItemType = "MULTIPLE_CHOICE" | "FILL_BLANK" | "MATCHING" | "EXAM" | "READING";
export type AdaptiveReason = "DUE" | "WEAK" | "NEW" | "EXAM";

export interface OptionDto {
  optionId: string;
  text: string;
}

export interface PairSideDto {
  id: string;
  text: string;
  /** Left items only: why this pair was picked. */
  reason: AdaptiveReason | null;
}

export interface PairAnswerDto {
  leftId: string;
  rightId: string;
}

export interface ExplanationDto {
  term: string | null;
  meaning: string | null;
  example: string | null;
  chosenTerm: string | null;
  chosenMeaning: string | null;
  note: string | null;
}

export interface ItemFeedbackDto {
  itemId: string;
  correct: boolean;
  correctOptionId: string | null;
  selectedOptionId: string | null;
  pairResults: { leftId: string; correct: boolean }[] | null;
  correctPairs: PairAnswerDto[] | null;
  explanation: ExplanationDto | null;
}

export interface AdaptiveItemDto {
  itemId: string;
  type: AdaptiveItemType;
  template: string;
  reason: AdaptiveReason;
  skillLabel: string | null;
  instruction: string;
  prompt: string | null;
  hint: string | null;
  /** READING items: the passage the question is about. */
  contextTitle: string | null;
  context: string | null;
  options: OptionDto[] | null;
  left: PairSideDto[] | null;
  right: PairSideDto[] | null;
  unitCount: number;
  answered: boolean;
  feedback: ItemFeedbackDto | null;
}

export interface FocusSkillDto {
  skillKey: string;
  label: string;
  score: number;
}

export interface AdaptiveSessionDto {
  sessionId: string;
  expiresAt: string;
  plan: { due: number; weak: number; fresh: number; exam: number };
  focusSkills: FocusSkillDto[];
  totalUnits: number;
  answeredUnits: number;
  correctUnits: number;
  completed: boolean;
  items: AdaptiveItemDto[];
}

export interface ItemAnswerDto {
  itemId: string;
  selectedOptionId?: string;
  pairs?: PairAnswerDto[];
}

export interface AnswerResultDto {
  feedback: ItemFeedbackDto[];
  answeredItems: number;
  totalItems: number;
  correctUnits: number;
  answeredUnits: number;
  totalUnits: number;
  completed: boolean;
}

export interface AdaptiveSummaryDto {
  dueToday: number;
  backlog: number;
  reviewedToday: number;
  dailyCap: number;
  newAvailable: number;
  focusSkills: FocusSkillDto[];
}
