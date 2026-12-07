import type { ComponentType } from "react";
import type { ExerciseEntityKind } from "@/features/exercise/api";
import type { ExerciseDto, ExerciseType } from "@/features/exercise/types";
import MultipleChoiceGame from "@/features/exercise/games/MultipleChoiceGame";
import FlashcardGame from "@/features/exercise/games/FlashcardGame";
import MatchingGame from "@/features/exercise/games/MatchingGame";
import TypingGame from "@/features/exercise/games/TypingGame";

export interface GameEngineProps {
  /** Which content domain this game instance is quizzing on -- determines the API base path and the "back" link. */
  entityKind: ExerciseEntityKind;
  entityId: number;
  exercise: ExerciseDto;
}

/** URL segment -> backend ExerciseType + display label. Add a new game by appending here. */
export const GAME_ROUTES = [
  { routeSegment: "multiple-choice", exerciseType: "MULTIPLE_CHOICE" as ExerciseType, label: "Çoktan Seçmeli" },
  { routeSegment: "flashcards", exerciseType: "FILL_BLANK" as ExerciseType, label: "Kelime Kartları" },
  { routeSegment: "matching", exerciseType: "MATCHING" as ExerciseType, label: "Eşleştirme" },
  { routeSegment: "typing", exerciseType: "TYPING" as ExerciseType, label: "Yazarak Öğren" },
] as const;

export function findGameRoute(routeSegment: string) {
  return GAME_ROUTES.find((route) => route.routeSegment === routeSegment);
}

/** ExerciseType -> the component that renders/grades that game. Open/Closed: new type = new entry, no edits elsewhere. */
export const GAME_ENGINE_REGISTRY: Record<ExerciseType, ComponentType<GameEngineProps>> = {
  MULTIPLE_CHOICE: MultipleChoiceGame,
  FILL_BLANK: FlashcardGame,
  MATCHING: MatchingGame,
  TYPING: TypingGame,
};
