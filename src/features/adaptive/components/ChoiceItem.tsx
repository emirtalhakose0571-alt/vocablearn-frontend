"use client";

import type { AdaptiveItemDto, ItemFeedbackDto } from "@/features/adaptive/types";
import Prompt from "@/features/adaptive/components/Prompt";

interface Props {
  item: AdaptiveItemDto;
  selected: string | null;
  onSelect: (optionId: string) => void;
  feedback: ItemFeedbackDto | null;
}

/** MULTIPLE_CHOICE, FILL_BLANK, EXAM and READING items: a prompt (READING: with its passage) and the options. */
export default function ChoiceItem({ item, selected, onSelect, feedback }: Props) {
  const isExam = item.type === "EXAM" || item.type === "READING";
  return (
    <div className="space-y-4">
      {item.type === "READING" && item.context && (
        <div className="max-h-80 overflow-y-auto rounded-lg border border-gray-200 bg-gray-50 p-4">
          {item.contextTitle && <p className="mb-2 font-semibold text-headingColor">{item.contextTitle}</p>}
          {item.context.split("\n\n").map((paragraph, i) => (
            <p key={i} className="mb-3 text-sm leading-relaxed text-headingColor last:mb-0">
              {paragraph}
            </p>
          ))}
        </div>
      )}
      {item.prompt && (isExam || item.type === "FILL_BLANK" ? (
        <Prompt text={item.prompt} />
      ) : (
        <p className="text-2xl font-bold text-headingColor">{item.prompt}</p>
      ))}
      {item.hint && <p className="text-sm italic text-contentColor">{item.hint}</p>}
      <div className="grid gap-2">
        {(item.options ?? []).map((option, index) => {
          const isSelected = selected === option.optionId;
          const isCorrect = feedback?.correctOptionId === option.optionId;
          const isWrongPick = feedback && isSelected && !feedback.correct;
          let style = "border-gray-200 bg-white hover:border-primaryColor";
          if (feedback) {
            style = isCorrect
              ? "border-green-500 bg-green-50"
              : isWrongPick
                ? "border-red-500 bg-red-50"
                : "border-gray-200 bg-white opacity-70";
          } else if (isSelected) {
            style = "border-primaryColor bg-primaryColor/10";
          }
          return (
            <button
              key={option.optionId}
              type="button"
              disabled={!!feedback}
              onClick={() => onSelect(option.optionId)}
              className={`flex items-start gap-3 rounded-lg border-2 px-4 py-3 text-left transition-colors ${style}`}
            >
              <span className="font-semibold text-primaryColor">{isExam ? option.optionId : "ABCDE"[index]})</span>
              <span className="text-headingColor">{option.text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
