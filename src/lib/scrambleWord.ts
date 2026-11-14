/** Shuffles the letters within each space-separated segment of `word`, keeping word boundaries intact as a hint shape (e.g. "take action" -> "aekt oniatc"). */
export function scrambleWord(word: string): string {
  return word
    .split(" ")
    .map((segment) => shuffleLetters(segment))
    .join(" ");
}

function shuffleLetters(segment: string): string {
  const letters = segment.split("");
  if (letters.length <= 1) {
    return segment;
  }
  let shuffled = letters;
  // avoid a no-op shuffle landing back on the original order when possible
  for (let attempt = 0; attempt < 5; attempt++) {
    shuffled = [...letters];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    if (shuffled.join("") !== segment) {
      break;
    }
  }
  return shuffled.join("");
}
