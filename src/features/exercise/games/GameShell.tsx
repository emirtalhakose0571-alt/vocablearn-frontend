import Link from "next/link";
import type { ReactNode } from "react";
import type { ExerciseEntityKind } from "@/features/exercise/api";
import type { ExerciseResultDto } from "@/features/exercise/types";

const BACK_LABEL: Record<ExerciseEntityKind, string> = {
  passages: "← Parçaya Dön",
  conjunctions: "← Konuya Dön",
};

export default function GameShell({
  entityKind,
  entityId,
  title,
  icon,
  totalItems,
  result,
  children,
  onRetry,
  progress,
}: {
  entityKind: ExerciseEntityKind;
  entityId: number;
  title: string;
  icon?: string;
  totalItems: number;
  result: ExerciseResultDto | null;
  children: ReactNode;
  onRetry: () => void;
  /** Optional 0-100 progress (e.g. current round within a multi-round game). */
  progress?: number;
}) {
  const backHref = `/${entityKind}/${entityId}`;

  return (
    <div className="space-y-6">
      <Link
        href={backHref}
        className="inline-flex items-center gap-1 text-sm font-semibold text-primaryColor hover:underline"
      >
        {BACK_LABEL[entityKind]}
      </Link>

      <div className="flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-3xl font-bold text-headingColor">
          {icon && <span aria-hidden>{icon}</span>}
          {title}
        </h1>
        <span className="text-sm font-medium text-contentColor">{totalItems} öğe</span>
      </div>

      {typeof progress === "number" && (
        <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-2 rounded-full bg-gradient-to-r from-primaryColor to-secondaryColor transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      {children}

      {result && (
        <div className="rounded-xl border border-primaryColor/20 bg-gradient-to-br from-primaryColor/10 to-secondaryColor/10 p-8 text-center">
          <p className="text-5xl">{result.scorePercentage >= 70 ? "🎉" : result.scorePercentage >= 40 ? "👍" : "💪"}</p>
          <p className="mt-3 text-2xl font-bold text-headingColor">
            {result.correctCount}/{result.totalCount} doğru (%{result.scorePercentage})
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onRetry}
              className="rounded-full bg-primaryColor px-6 py-2 font-semibold text-white transition-colors hover:bg-primaryColor/90"
            >
              Tekrar Dene
            </button>
            <Link
              href={backHref}
              className="rounded-full border border-primaryColor px-6 py-2 font-semibold text-primaryColor transition-colors hover:bg-primaryColor hover:text-white"
            >
              {entityKind === "passages" ? "Parçaya Dön" : "Konuya Dön"}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
