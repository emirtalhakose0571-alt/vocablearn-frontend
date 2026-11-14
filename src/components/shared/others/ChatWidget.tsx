"use client";

import { useState, useRef, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useCurrentUser } from "@/hooks/useAuth";
import { askChat } from "@/lib/api/chat";
import { useActiveQuestionContext } from "@/lib/activeQuestionContext";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

export default function ChatWidget() {
  const { data: user } = useCurrentUser();
  const { activeQuestionContext } = useActiveQuestionContext();
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const askMutation = useMutation({
    mutationFn: askChat,
    onSuccess: (response) => {
      setMessages((prev) => [...prev, { role: "assistant", text: response.answer }]);
    },
    onError: () => {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Bir hata oluştu, lütfen tekrar dene." },
      ]);
    },
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, askMutation.isPending]);

  if (!user) {
    return null;
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const question = input.trim();
    if (!question || askMutation.isPending) {
      return;
    }
    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setInput("");
    askMutation.mutate({ question, context: activeQuestionContext });
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen && (
        <div
          className={`mb-4 flex flex-col overflow-hidden rounded-xl border border-gray-100 bg-white shadow-lg transition-all ${
            isExpanded ? "h-[80vh] w-[36rem] max-w-[92vw]" : "h-[480px] w-80 sm:w-96"
          }`}
        >
          <div className="flex items-center justify-between bg-primaryColor px-4 py-3">
            <span className="text-sm font-semibold text-white">Konu Asistanı</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsExpanded((prev) => !prev)}
                className="text-white/80 hover:text-white"
                aria-label={isExpanded ? "Küçült" : "Genişlet"}
                title={isExpanded ? "Küçült" : "Genişlet"}
              >
                <i className={isExpanded ? "icofont-collapse" : "icofont-expand"} />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-white/80 hover:text-white"
                aria-label="Kapat"
              >
                <i className="icofont-close" />
              </button>
            </div>
          </div>

          {activeQuestionContext && (
            <div className="border-b border-amber-100 bg-amber-50 px-4 py-1.5 text-xs text-amber-700">
              📍 Şu an baktığın soruyu görüyorum, onunla ilgili sorabilirsin.
            </div>
          )}

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.length === 0 && (
              <p className="text-sm text-contentColor">
                {activeQuestionContext
                  ? "Bu sorudaki boşluğu/seçeneği veya izahı sorabilirsin. Ya da konu anlatımlarına dayanarak genel bir soru sor."
                  : 'Konu anlatımlarına dayanarak sorularını yanıtlayabilirim. Örn: "must ve have to arasındaki fark nedir?"'}
              </p>
            )}
            {messages.map((message, index) => (
              <div
                key={index}
                className={`max-w-[85%] rounded-lg px-3 py-2 text-sm ${
                  message.role === "user"
                    ? "ml-auto bg-primaryColor text-white"
                    : "bg-gray-100 text-headingColor"
                }`}
              >
                {message.text}
              </div>
            ))}
            {askMutation.isPending && (
              <div className="max-w-[85%] rounded-lg bg-gray-100 px-3 py-2 text-sm text-contentColor">
                Düşünüyor...
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-gray-100 p-3">
            <input
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Sorunu yaz..."
              disabled={askMutation.isPending}
              className="flex-1 rounded-full border border-gray-200 px-4 py-2 text-sm text-headingColor outline-none focus:border-primaryColor"
            />
            <button
              type="submit"
              disabled={askMutation.isPending || !input.trim()}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primaryColor text-white disabled:opacity-50"
              aria-label="Gönder"
            >
              <i className="icofont-paper-plane" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-primaryColor text-2xl text-white shadow-lg transition-transform hover:scale-105"
        aria-label="Konu asistanını aç"
      >
        <i className={isOpen ? "icofont-close" : "icofont-chat"} />
      </button>
    </div>
  );
}
