/** Sınav sekmeleri. "HEPSI" filtresizdir, sunucuda bir etiket değildir. */
export type ExamCode = "YDS" | "YOKDIL" | "YDT" | "HARICI";
export type ResourceTab = ExamCode | "HEPSI";

export const RESOURCE_TABS: { id: ResourceTab; label: string }[] = [
  { id: "YDS", label: "YDS" },
  { id: "YOKDIL", label: "YÖKDİL" },
  { id: "YDT", label: "YDT" },
  { id: "HARICI", label: "Harici kaynak" },
  { id: "HEPSI", label: "Hepsi" },
];

export const EXAM_LABELS: Record<ExamCode, string> = {
  YDS: "YDS",
  YOKDIL: "YÖKDİL",
  YDT: "YDT",
  HARICI: "Harici kaynak",
};

export interface ResourceDto {
  id: string;
  builtIn: boolean;
  type: "QUIZ_SET" | "PASSAGES" | "CONJUNCTIONS" | "MODALS" | "UPLOAD";
  title: string;
  description: string | null;
  exams: ExamCode[];
  wordCount: number;
  sentenceCount: number;
  questionCount: number;
  passageId: number | null;
  quizSetId: number | null;
  fileName: string | null;
  createdAt: string | null;
  notes: string | null;
  deletable: boolean;
  link: string | null;
}
