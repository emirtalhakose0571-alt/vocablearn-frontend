export interface ModalEntryDto {
  id: number;
  order: number;
  englishTerm: string;
  turkishMeaning: string;
  exampleSentence: string | null;
}

export interface ModalCategorySummaryDto {
  id: number;
  order: number;
  title: string;
  usageNote: string | null;
  entryCount: number;
}

export interface ModalCategoryDetailDto {
  id: number;
  order: number;
  title: string;
  usageNote: string | null;
  entries: ModalEntryDto[];
}
