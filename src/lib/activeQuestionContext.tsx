"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

/**
 * Lets any page (currently: QuizRunner) publish "here's exactly what the
 * learner is looking at right now" as a plain-text blob, and lets the
 * globally-mounted ChatWidget read it and send it along with the user's
 * question -- so "bu soruda neden X oldu?" actually has a "bu soru" to
 * refer to instead of only the generic grammar-topic PDFs in the RAG
 * vector store.
 */
interface ActiveQuestionContextValue {
  activeQuestionContext: string | null;
  setActiveQuestionContext: (value: string | null) => void;
}

const ActiveQuestionContext = createContext<ActiveQuestionContextValue | null>(null);

export function ActiveQuestionProvider({ children }: { children: ReactNode }) {
  const [activeQuestionContext, setActiveQuestionContext] = useState<string | null>(null);

  const value = useMemo(
    () => ({ activeQuestionContext, setActiveQuestionContext }),
    [activeQuestionContext],
  );

  return <ActiveQuestionContext.Provider value={value}>{children}</ActiveQuestionContext.Provider>;
}

export function useActiveQuestionContext() {
  const ctx = useContext(ActiveQuestionContext);
  if (!ctx) {
    throw new Error("useActiveQuestionContext must be used within an ActiveQuestionProvider");
  }
  return ctx;
}
