"use client";

import * as Popover from "@radix-ui/react-popover";
import { useState } from "react";
import { matchVocabInText } from "@/features/passages/lib/vocabMatcher";
import type { SentenceDto, VocabularyWordDto } from "@/features/passages/types";
import VocabWord from "@/features/passages/components/VocabWord";

export default function SentenceSpan({
  sentence,
  vocabulary,
}: {
  sentence: SentenceDto;
  vocabulary: VocabularyWordDto[];
}) {
  const [open, setOpen] = useState(false);
  const segments = matchVocabInText(sentence.english, vocabulary);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <span
          className="cursor-pointer rounded transition-colors hover:bg-primaryColor/10"
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
        >
          {segments.map((segment, index) =>
            segment.vocabWord ? (
              <VocabWord key={index} text={segment.text} word={segment.vocabWord} />
            ) : (
              <span key={index}>{segment.text}</span>
            ),
          )}
          {" "}
        </span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          side="bottom"
          sideOffset={8}
          className="z-40 max-w-md rounded-md border border-primaryColor/20 bg-white px-4 py-3 text-sm text-contentColor shadow-xl"
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
        >
          {sentence.turkish}
          <Popover.Arrow className="fill-white" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
