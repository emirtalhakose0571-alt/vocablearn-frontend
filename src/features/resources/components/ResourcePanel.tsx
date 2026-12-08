"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRef, useState } from "react";
import { deleteResource, listResources, uploadResource } from "@/features/resources/api";
import { EXAM_LABELS, type ExamCode, type ResourceDto, type ResourceTab } from "@/features/resources/types";

interface Props {
  tab: ResourceTab;
}

const TYPE_ICONS: Record<ResourceDto["type"], string> = {
  QUIZ_SET: "📝",
  PASSAGES: "📖",
  CONJUNCTIONS: "🔗",
  MODALS: "🧩",
  UPLOAD: "📄",
};

function counts(r: ResourceDto): string {
  const parts: string[] = [];
  if (r.questionCount) parts.push(`${r.questionCount} soru`);
  if (r.wordCount) parts.push(r.type === "CONJUNCTIONS" || r.type === "MODALS" ? `${r.wordCount} kalıp` : `${r.wordCount} kelime`);
  if (r.sentenceCount) parts.push(`${r.sentenceCount} cümle`);
  return parts.join(" · ");
}

/**
 * Bir sınav sekmesinin kaynak paneli: yerleşik içerik (silinemez) + eklenen
 * PDF'ler (görüntüle / sil) + PDF ekleme formu. "Hepsi" sekmesinde her şey
 * listelenir ve yükleme için sekme seçilir.
 */
export default function ResourcePanel({ tab }: Props) {
  const queryClient = useQueryClient();
  const fileInput = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [uploadExam, setUploadExam] = useState<ExamCode>(tab === "HEPSI" ? "HARICI" : tab);
  const [lastResult, setLastResult] = useState<ResourceDto | null>(null);

  const { data, isLoading, isError } = useQuery({ queryKey: ["resources"], queryFn: listResources });

  const invalidateContent = () => {
    // Yeni/silinen içerik parça, quiz ve kişisel çalışma listelerini de etkiler.
    for (const key of ["resources", "passages", "quiz-sets", "progress"]) {
      queryClient.invalidateQueries({ queryKey: [key] });
    }
  };

  const upload = useMutation({
    mutationFn: () => uploadResource(file as File, tab === "HEPSI" ? uploadExam : tab, title),
    onSuccess: (created) => {
      setLastResult(created);
      setFile(null);
      setTitle("");
      if (fileInput.current) fileInput.current.value = "";
      invalidateContent();
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteResource(id),
    onSuccess: invalidateContent,
  });

  const visible = (data ?? []).filter((r) => tab === "HEPSI" || r.exams.includes(tab));
  const builtIns = visible.filter((r) => r.builtIn);
  const uploads = visible.filter((r) => !r.builtIn);

  const onDelete = (r: ResourceDto) => {
    if (window.confirm(`"${r.title}" kaynağı ve ondan üretilen kelimeler/sorular silinsin mi?`)) {
      remove.mutate(r.id);
    }
  };

  return (
    <div className="space-y-10">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (file) upload.mutate();
        }}
        className="rounded-xl border border-dashed border-primaryColor/40 bg-white p-6"
      >
        <h2 className="text-lg font-bold text-headingColor">
          PDF ekle{tab !== "HEPSI" && <span className="font-normal text-contentColor"> · {EXAM_LABELS[tab]}</span>}
        </h2>
        <p className="mt-1 text-sm text-contentColor">
          Metni seçilebilen PDF&apos;ler işlenir: &quot;kelime - anlam&quot; listeleri kelime kartına, İngilizce okuma
          metinleri boşluk doldurma cümlelerine, A)–E) şıklı sorular (cevap anahtarıyla) soru setine dönüşür. Taranmış
          (görüntü) PDF&apos;ler desteklenmez.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <input
            ref={fileInput}
            type="file"
            accept="application/pdf,.pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="text-sm"
          />
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Başlık (isteğe bağlı)"
            className="rounded-md border border-gray-200 px-3 py-1.5 text-sm"
          />
          {tab === "HEPSI" && (
            <select
              value={uploadExam}
              onChange={(e) => setUploadExam(e.target.value as ExamCode)}
              className="rounded-md border border-gray-200 px-3 py-1.5 text-sm"
            >
              {(Object.keys(EXAM_LABELS) as ExamCode[]).map((code) => (
                <option key={code} value={code}>
                  {EXAM_LABELS[code]}
                </option>
              ))}
            </select>
          )}
          <button
            type="submit"
            disabled={!file || upload.isPending}
            className="rounded-md bg-primaryColor px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {upload.isPending ? "İşleniyor..." : "Yükle"}
          </button>
        </div>
        {upload.isError && <p className="mt-3 text-sm text-secondaryColor3">{(upload.error as Error).message}</p>}
        {lastResult && !upload.isError && (
          <p className="mt-3 text-sm text-green-700">
            &quot;{lastResult.title}&quot; eklendi: {counts(lastResult) || "içerik"}.
            {lastResult.notes && <span className="block text-contentColor2">{lastResult.notes}</span>}
          </p>
        )}
      </form>

      {isLoading && <p className="text-contentColor">Yükleniyor...</p>}
      {isError && <p className="text-secondaryColor3">Kaynaklar yüklenemedi.</p>}

      <section>
        <h2 className="mb-4 text-xl font-bold text-headingColor">Eklenen kaynaklar</h2>
        {uploads.length === 0 ? (
          <p className="text-sm text-contentColor2">Bu sekmede henüz eklenmiş bir PDF yok.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {uploads.map((r) => (
              <li key={r.id} className="flex flex-col rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                <span className="text-xs font-semibold uppercase tracking-wide text-secondaryColor">
                  {TYPE_ICONS[r.type]} {r.description}
                </span>
                <h3 className="mt-2 font-bold leading-snug text-headingColor">{r.title}</h3>
                <p className="mt-1 text-sm text-contentColor">{counts(r) || "—"}</p>
                {r.notes && <p className="mt-2 text-xs italic text-contentColor2">{r.notes}</p>}
                <div className="mt-auto flex flex-wrap gap-2 pt-4 text-sm font-semibold">
                  {r.passageId != null && (
                    <Link href={`/passages/${r.passageId}`} className="text-primaryColor hover:underline">
                      Metin &amp; kelimeler
                    </Link>
                  )}
                  {r.quizSetId != null && (
                    <Link href={`/quizzes/${r.quizSetId}`} className="text-primaryColor hover:underline">
                      Soruları çöz
                    </Link>
                  )}
                  {r.deletable && (
                    <button
                      type="button"
                      onClick={() => onDelete(r)}
                      disabled={remove.isPending}
                      className="ml-auto text-secondaryColor3 hover:underline disabled:opacity-50"
                    >
                      Sil
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
        {remove.isError && <p className="mt-3 text-sm text-secondaryColor3">{(remove.error as Error).message}</p>}
      </section>

      {builtIns.length > 0 && (
      <section>
        <h2 className="mb-1 text-xl font-bold text-headingColor">Yerleşik kaynaklar</h2>
        <p className="mb-4 text-sm text-contentColor2">Uygulamayla gelen içerik; silinemez.</p>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {builtIns.map((r) => (
            <li key={r.id}>
              <Link
                href={r.link ?? "#"}
                className="block h-full rounded-xl border border-gray-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
              >
                <span className="text-xs font-semibold uppercase tracking-wide text-secondaryColor">
                  {TYPE_ICONS[r.type]} {r.description}
                </span>
                <h3 className="mt-2 font-bold leading-snug text-headingColor">{r.title}</h3>
                <p className="mt-1 text-sm text-contentColor">{counts(r)}</p>
                <p className="mt-2 text-xs text-contentColor2">
                  {r.exams.map((e) => EXAM_LABELS[e] ?? e).join(" · ")}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      )}
    </div>
  );
}
