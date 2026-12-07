import type { ParagraphDto, VocabularyWordDto } from "@/features/passages/types";
import SentenceSpan from "@/features/passages/components/SentenceSpan";

export default function PassageReader({
  paragraphs,
  vocabulary,
}: {
  paragraphs: ParagraphDto[];
  vocabulary: VocabularyWordDto[];
}) {
  return (
    <div className="space-y-5 text-lg leading-[1.9] text-contentColor">
      {paragraphs.map((paragraph) => (
        <p key={paragraph.order} className="text-justify">
          {paragraph.sentences.map((sentence) => (
            <SentenceSpan key={sentence.order} sentence={sentence} vocabulary={vocabulary} />
          ))}
        </p>
      ))}
    </div>
  );
}
