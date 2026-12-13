import type { AdaptiveItemDto, ItemFeedbackDto } from "@/features/adaptive/types";

/** Right/wrong banner plus the explanation: term = meaning, example, and what it was confused with. */
export default function FeedbackCard({ item, feedback }: { item: AdaptiveItemDto; feedback: ItemFeedbackDto }) {
  const e = feedback.explanation;
  const isExam = item.type === "EXAM" || item.type === "READING";
  return (
    <div
      className={`rounded-xl border-2 p-4 ${feedback.correct ? "border-green-500 bg-green-50" : "border-red-500 bg-red-50"}`}
    >
      <p className={`text-lg font-bold ${feedback.correct ? "text-green-700" : "text-red-700"}`}>
        {feedback.correct ? "Doğru!" : "Yanlış"}
      </p>
      {e && (
        <div className="mt-2 space-y-1 text-sm text-headingColor">
          {isExam ? (
            <>
              {e.term && <p>Doğru cevap: <strong>{e.term}</strong></p>}
              {e.meaning && <p className="text-contentColor">Çeviri: {e.meaning}</p>}
              {e.note && <p className="text-contentColor">{e.note}</p>}
            </>
          ) : (
            <>
              {e.term && (
                <p>
                  <strong>{e.term}</strong>
                  {e.meaning ? ` = ${e.meaning}` : ""}
                </p>
              )}
              {e.example && <p className="italic text-contentColor">{e.example}</p>}
              {e.chosenTerm && (
                <p className="text-red-700">
                  Karıştırdığın: <strong>{e.chosenTerm}</strong>
                  {e.chosenMeaning ? ` = ${e.chosenMeaning}` : ""}
                </p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
