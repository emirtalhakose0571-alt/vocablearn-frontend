/** Renders a prompt with "_____" (generated blanks) and "----" (past-exam blanks) as a styled gap. */
export default function Prompt({ text }: { text: string }) {
  const parts = text.split(/(_____|----)/);
  return (
    <p className="text-lg leading-relaxed text-headingColor">
      {parts.map((part, i) =>
        part === "_____" || part === "----" ? (
          <span
            key={i}
            className="mx-1 inline-block min-w-[4rem] border-b-2 border-primaryColor align-baseline"
            aria-label="boşluk"
          >
            &nbsp;
          </span>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </p>
  );
}
