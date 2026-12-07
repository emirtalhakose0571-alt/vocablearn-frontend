"use client";

import { useState } from "react";
import { TOPIC_TREE, type TopicBranch, type TopicLeaf, type TopicRootNode } from "@/features/topics/lib/topicTree";

/**
 * Whole-to-parts grammar map: root = the 5 exam topics (trunk), branches =
 * the sub-rules inside each topic, leaves = one-line exam-tested facts
 * ("hap bilgi"), some backed by a cited real YDS/YÖKDİL question. Everything
 * starts collapsed so the page reads as "5 topics" first, then expands
 * toward the detail the learner clicks into -- bütünden parçaya.
 */
export default function TopicTree() {
  const [openRoots, setOpenRoots] = useState<Set<string>>(new Set());
  const [openBranches, setOpenBranches] = useState<Set<string>>(new Set());

  function toggleRoot(id: string) {
    setOpenRoots((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleBranch(key: string) {
    setOpenBranches((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  function expandAll() {
    setOpenRoots(new Set(TOPIC_TREE.map((r) => r.id)));
    setOpenBranches(
      new Set(TOPIC_TREE.flatMap((r) => r.branches.map((b) => `${r.id}::${b.label}`))),
    );
  }

  function collapseAll() {
    setOpenRoots(new Set());
    setOpenBranches(new Set());
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-contentColor">
          Önce 5 ana konuya (gövde), sonra alt kurallara (dal), sonra tek satırlık &quot;hap bilgi&quot;lere
          (yaprak) iniyorsun. Sınav örneği olan yapraklarda gerçek YDS/YÖKDİL sorusu alıntılanır.
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={expandAll}
            className="rounded-full border border-primaryColor px-4 py-1.5 text-xs font-semibold text-primaryColor transition-colors hover:bg-primaryColor hover:text-white"
          >
            Tümünü Aç
          </button>
          <button
            type="button"
            onClick={collapseAll}
            className="rounded-full border border-gray-200 px-4 py-1.5 text-xs font-semibold text-contentColor transition-colors hover:border-gray-400"
          >
            Tümünü Kapat
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {TOPIC_TREE.map((root) => (
          <RootNode
            key={root.id}
            root={root}
            isOpen={openRoots.has(root.id)}
            onToggle={() => toggleRoot(root.id)}
            openBranches={openBranches}
            onToggleBranch={toggleBranch}
          />
        ))}
      </div>
    </div>
  );
}

function RootNode({
  root,
  isOpen,
  onToggle,
  openBranches,
  onToggleBranch,
}: {
  root: TopicRootNode;
  isOpen: boolean;
  onToggle: () => void;
  openBranches: Set<string>;
  onToggleBranch: (key: string) => void;
}) {
  return (
    <div
      className="overflow-hidden rounded-2xl border bg-white shadow-sm"
      style={{ borderColor: isOpen ? root.color : "#e5e7eb" }}
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-gray-50"
      >
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-xl"
          style={{ backgroundColor: `${root.color}1A` }}
        >
          {root.icon}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-bold text-headingColor">{root.label}</span>
          <span className="mt-0.5 block text-sm text-contentColor">{root.summary}</span>
        </span>
        <span
          className="shrink-0 rounded-full px-3 py-1 text-xs font-semibold"
          style={{ backgroundColor: `${root.color}1A`, color: root.color }}
        >
          {root.branches.length} dal
        </span>
        <span
          className="shrink-0 text-lg text-gray-300 transition-transform"
          style={{ transform: isOpen ? "rotate(90deg)" : "rotate(0deg)" }}
        >
          ›
        </span>
      </button>

      {isOpen && (
        <div className="space-y-3 border-t border-gray-100 bg-gray-50/60 px-5 py-4 pl-8">
          {root.branches.map((branch) => {
            const key = `${root.id}::${branch.label}`;
            return (
              <BranchNode
                key={key}
                branch={branch}
                color={root.color}
                isOpen={openBranches.has(key)}
                onToggle={() => onToggleBranch(key)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

function BranchNode({
  branch,
  color,
  isOpen,
  onToggle,
}: {
  branch: TopicBranch;
  color: string;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="relative border-l-2 pl-5" style={{ borderColor: `${color}55` }}>
      <span
        className="absolute -left-[5px] top-3 h-2 w-2 rounded-full"
        style={{ backgroundColor: color }}
      />
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-white"
      >
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold text-headingColor">{branch.label}</span>
          {branch.gist && !isOpen && (
            <span className="mt-0.5 block text-xs italic text-contentColor2">{branch.gist}</span>
          )}
        </span>
        <span
          className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-contentColor2"
          style={{ border: `1px solid ${color}33` }}
        >
          {branch.leaves.length} hap bilgi
        </span>
        <span
          className="shrink-0 text-sm text-gray-300 transition-transform"
          style={{ transform: isOpen ? "rotate(90deg)" : "rotate(0deg)" }}
        >
          ›
        </span>
      </button>

      {isOpen && (
        <div className="relative mt-1 space-y-2 border-l-2 border-dashed pl-5 pb-2" style={{ borderColor: `${color}33` }}>
          {branch.leaves.map((leaf, i) => (
            <LeafCard key={i} leaf={leaf} color={color} />
          ))}
        </div>
      )}
    </div>
  );
}

function LeafCard({ leaf, color }: { leaf: TopicLeaf; color: string }) {
  return (
    <div className="relative rounded-xl bg-white p-3.5 shadow-sm" style={{ border: `1px solid ${color}22` }}>
      <span
        className="absolute -left-[26px] top-4 h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: color }}
      />
      <p className="text-sm leading-relaxed text-contentColor">
        <span className="mr-1.5">🍃</span>
        {leaf.fact}
      </p>
      {leaf.example && (
        <p
          className="mt-2 rounded-lg px-3 py-2 text-xs leading-relaxed text-contentColor2"
          style={{ backgroundColor: `${color}0D` }}
        >
          📎 {leaf.example}
        </p>
      )}
    </div>
  );
}
