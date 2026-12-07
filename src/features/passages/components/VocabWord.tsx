"use client";

import * as Tooltip from "@radix-ui/react-tooltip";
import type { VocabularyWordDto } from "@/features/passages/types";

export default function VocabWord({ text, word }: { text: string; word: VocabularyWordDto }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <span
          className="cursor-help border-b-2 border-dotted border-primaryColor font-medium text-primaryColor"
          onClick={(event) => event.stopPropagation()}
        >
          {text}
        </span>
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content
          side="top"
          sideOffset={6}
          className="z-50 max-w-xs rounded-md bg-headingColor px-3 py-2 text-sm text-white shadow-lg"
        >
          {word.turkishMeaning}
          <Tooltip.Arrow className="fill-headingColor" />
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
