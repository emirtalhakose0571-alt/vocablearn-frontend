"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  widthClassName?: string;
}

/** Minimal, dependency-free centered modal: dimmed backdrop, Escape-to-close,
 * click-outside-to-close. Used for "İzah" / "Konu Tekrarı" so they no longer
 * permanently reserve a column of screen space -- they only show up when
 * actually asked for. */
export default function Modal({ open, onClose, title, children, widthClassName = "max-w-xl" }: Props) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className={`max-h-[85vh] w-full ${widthClassName} overflow-y-auto rounded-2xl bg-white p-6 shadow-xl`}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-4">
          <p className="text-lg font-bold text-headingColor">{title}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-contentColor2 hover:bg-gray-100 hover:text-headingColor"
          >
            <i className="icofont-close" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
