/**
 * Heuristic grammar-pattern classifier for the exam QUIZ's progressive
 * hints. Each option in this question bank is a short verb-phrase like
 * "must have been" or "to be referring" -- this guesses which tense/modal/
 * passive/gerund-infinitive "shape" a phrase belongs to, purely from its
 * surface form (auxiliary + participle/ -ing endings), so the hint UI can
 * say "this blank needs a <shape>; options with a different shape are
 * eliminated" without anyone having hand-authored a label per question.
 *
 * It's intentionally approximate -- a study aid, not a parser. Labels are
 * in Turkish so they read naturally inside the hint sentence.
 */

import type { TopicId } from "@/features/topics/lib/topicNotes";

/** Verbs whose V1 and V2 forms are spelled identically, so a bare form genuinely could be either tense. */
const INVARIANT_V1_V2_VERBS = new Set([
  "cut",
  "put",
  "hit",
  "hurt",
  "cost",
  "cast",
  "shut",
  "split",
  "spread",
  "set",
  "bet",
  "let",
  "quit",
  "broadcast",
  "read",
  "burst",
  "bid",
  "rid",
]);

const MODALS = [
  "cannot",
  "can't",
  "can",
  "could not",
  "couldn't",
  "could",
  "may not",
  "may",
  "might not",
  "might",
  "must not",
  "mustn't",
  "must",
  "shall",
  "should not",
  "shouldn't",
  "should",
  "will not",
  "won't",
  "will",
  "would not",
  "wouldn't",
  "would",
  "ought not to",
  "ought to",
  "used to",
  "had better",
  "have to",
  "has to",
  "had to",
  "need to",
  "needn't",
  "don't have to",
  "doesn't have to",
  "didn't have to",
];

function stripParens(phrase: string): string {
  return phrase.replace(/\([^)]*\)/g, "").trim();
}

/** Splits an option like "must have been / to be referring" into its per-blank phrases. */
export function splitBlanks(optionText: string): string[] {
  return optionText.split("/").map((part) => stripParens(part).trim().toLowerCase());
}

function matchModal(phrase: string): { modal: string; rest: string } | null {
  for (const modal of MODALS) {
    if (phrase === modal || phrase.startsWith(modal + " ")) {
      return { modal, rest: phrase.slice(modal.length).trim() };
    }
  }
  return null;
}

/** Classifies a single blank's phrase into a short Turkish pattern label. */
export function classifyForm(rawPhrase: string): string {
  const phrase = stripParens(rawPhrase).trim().toLowerCase();
  if (!phrase) return "belirsiz yapı";

  // Infinitive family: "to ..."
  if (phrase.startsWith("to ")) {
    const rest = phrase.slice(3).trim();
    if (rest.startsWith("have been ") && /\b(ed|en|t)$/.test(rest) ) {
      return "to have been + V3 (edilgen mastarın geçmiş hali)";
    }
    if (rest.startsWith("have ")) return "to have + V3 (mastarın geçmiş hali)";
    if (rest.startsWith("be being ")) return "to be being + V3 (nadir, edilgen sürerlilik mastarı)";
    if (rest.startsWith("be ") && rest.endsWith("ing")) return "to be + Ving (sürerlilik mastarı)";
    if (rest.startsWith("be ")) return "to be + V3 (edilgen mastar)";
    return "to + V1 (yalın mastar)";
  }

  // Gerund / participle family
  if (phrase.startsWith("having been ")) return "having been + V3 (edilgen geçmiş ulaç)";
  if (phrase.startsWith("having ")) return "having + V3 (geçmiş ulaç)";
  if (phrase.startsWith("being ")) return "being + V3 (edilgen ulaç / Ving)";

  // Modal family (check before plain tense since modals start with their own auxiliary).
  // The specific modal word (may/must/should/...) is deliberately left out of the
  // returned label -- two options that both use "modal + have V3" share the same
  // *structural* shape even if one says "must" and the other "may"; eliminating
  // by structure (tense/aspect), not by modal-choice semantics, is the whole point.
  const modalMatch = matchModal(phrase);
  if (modalMatch) {
    const { rest } = modalMatch;
    const isIngEnding = rest.endsWith("ing");
    if (rest === "have been" || rest.startsWith("have been ")) {
      return isIngEnding
        ? "modal + have been + Ving (geçmişe yönelik modal + sürerlilik)"
        : "modal + have been + V3 (geçmişe yönelik edilgen modal)";
    }
    if (rest === "have" || rest.startsWith("have ")) {
      return "modal + have + V3 (geçmişe yönelik modal)";
    }
    if (rest === "be being" || rest.startsWith("be being ")) {
      return "modal + be being + V3 (nadir modal yapı)";
    }
    if ((rest === "be" || rest.startsWith("be ")) && isIngEnding) {
      return "modal + be + Ving (şu an süren eylem + modal)";
    }
    if (rest === "be" || rest.startsWith("be ")) {
      return "modal + be + V3 (edilgen modal)";
    }
    if (!rest) {
      return "modal (fiilsiz)";
    }
    return "modal + V1 (yalın modal)";
  }

  // Plain tense family (no modal, no "to", no gerund marker already handled above)
  if (/^(am|is|are) being /.test(phrase)) return "Şimdiki Zaman - Edilgen Sürerlilik (is/are being V3)";
  if (/^(was|were) being /.test(phrase)) return "Geçmiş Zaman - Edilgen Sürerlilik (was/were being V3)";
  if (/^(has|have) been \w+ing/.test(phrase)) return "Present Perfect Continuous (has/have been Ving)";
  if (/^had been \w+ing/.test(phrase)) return "Past Perfect Continuous (had been Ving)";
  if (/^will have been \w+ing/.test(phrase)) return "Future Perfect Continuous (will have been Ving)";
  if (/^will have been /.test(phrase)) return "Future Perfect - Edilgen (will have been V3)";
  if (/^(has|have) been /.test(phrase)) return "Present Perfect - Edilgen (has/have been V3)";
  if (/^had been /.test(phrase)) return "Past Perfect - Edilgen (had been V3)";
  if (/^will have /.test(phrase)) return "Future Perfect (will have V3)";
  if (/^(has|have) /.test(phrase)) return "Present Perfect (has/have V3)";
  if (/^had /.test(phrase)) return "Past Perfect (had V3)";
  if (/^will be \w+ing/.test(phrase)) return "Future Continuous (will be Ving)";
  if (/^will be /.test(phrase)) return "Future - Edilgen (will be V3)";
  if (/^will /.test(phrase)) return "Future Simple (will V1)";
  if (/^(am|is|are) \w+ing/.test(phrase)) return "Present Continuous (am/is/are Ving)";
  if (/^(was|were) \w+ing/.test(phrase)) return "Past Continuous (was/were Ving)";
  if (/^(am|is|are) /.test(phrase)) return "Şimdiki Zaman - Edilgen (am/is/are V3)";
  if (/^(was|were) /.test(phrase)) return "Geçmiş Zaman - Edilgen (was/were V3)";
  if (/^\w+ing$/.test(phrase) || /^\w+ing /.test(phrase)) return "Ving (gerund/ulaç)";

  // Fallback: simple present/past base form -- no irregular-verb dictionary
  // to spell out V1 vs V2 for every irregular verb, but a regular -ed
  // ending is an unambiguous past marker, and a bare form with no -ed and
  // no 3rd-person -s is overwhelmingly Simple Present in practice (plural
  // subject, or a general-truth statement) -- true V1==V2 irregulars
  // (cut/put/hit/cost/set/let/spread/shut/burst...) are a small closed set,
  // so only *those* get the honest "could be either" hedge.
  if (/\b\w+(ed)$/.test(phrase)) return "Simple Past (V2 - düzenli fiil)";
  if (/s$/.test(phrase.split(" ")[0])) return "Simple Present (3. tekil şahıs -s)";
  const bareVerb = phrase.split(" ").pop() ?? phrase;
  if (INVARIANT_V1_V2_VERBS.has(bareVerb)) return "Simple Present/Past (yalın zaman, V1=V2 aynı fiil)";
  return "Simple Present (yalın V1 -- çoğul/genel özne)";
}

/**
 * Preposition-ish words that signal "a gerund (Ving) follows" when they sit
 * right before the blank (e.g. "...the chance ---- exotic foods" has no
 * preposition, but "...efforts ---- drinkable water" does via "in"). Longer
 * phrases are listed first so "instead of" matches before the bare "of".
 */
const GERUND_PRECEDING_CUES = [
  "instead of",
  "in spite of",
  "prior to",
  "despite",
  "without",
  "besides",
  "for",
  "of",
  "in",
  "on",
  "about",
  "by",
];

/**
 * Verbs that take a gerund directly as their object, with nothing in
 * between (facilitate/involve/entail Ving) -- distinct from the
 * INFINITIVE_PRECEDING_CUES verbs below, which take an OBJECT then "to V1"
 * (enable sb to V1). Seen in real exam data, e.g. "...equipment facilitates
 * ---- the location of a transmitter..." (2025 YÖKDİL Fen) -> "determining".
 */
const GERUND_DIRECT_VERB_CUES = [
  "facilitates",
  "facilitate",
  "facilitated",
  "involves",
  "involve",
  "involved",
  "entails",
  "entail",
  "entailed",
  "necessitates",
  "necessitate",
  "necessitated",
];

/** Words/phrases right before the blank that typically introduce a "to V1" infinitive. */
const INFINITIVE_PRECEDING_CUES = [
  "in order",
  "so as",
  "made it possible",
  "possible",
  "chance",
  "attempt",
  "decided",
  "decide",
  "wanted",
  "want",
  "needs",
  "need",
  "needed",
  "likely",
  "way",
  "enough",
  "effort",
  "first person",
  "enables",
  "enable",
  "enabled",
  "allows",
  "allow",
  "allowed",
  "forces",
  "force",
  "forced",
  "requires",
  "require",
  "required",
  "expects",
  "expect",
  "expected",
  "helps",
  "help",
  "helped",
  "seems",
  "seem",
  "seemed",
  "tends",
  "tend",
  "tended",
  "manages",
  "manage",
  "managed",
  "fails",
  "fail",
  "failed",
  "plans",
  "plan",
  "planned",
  "hopes",
  "hope",
  "hoped",
  "agrees",
  "agree",
  "agreed",
  "offers",
  "offer",
  "offered",
  "chooses",
  "choose",
  "chose",
  "opportunity",
  "ability",
  "struggle",
];

/**
 * Conjunctions that, when reduced (Reductions topic), drop their subject
 * and put the verb straight into Ving/having-V3 (active) or
 * being-V3/having-been-V3 (passive) -- "Before going to bed..." etc.
 */
const GERUND_REDUCTION_CONJUNCTIONS = [
  "due to",
  "prior to",
  "before",
  "after",
  "when",
  "while",
  "because",
  "since",
  "as",
  "although",
  "though",
];

/** "the first/only/best/most... to V1" -- a Reductions superlative/ordinal trigger for the infinitive. */
const SUPERLATIVE_OR_ORDINAL_RE = /\bthe\s+(first|second|third|last|only|best|most\s+\w+|easiest|fastest)\b/i;

/**
 * A passive reporting verb ("is believed/thought/known/said/supposed/
 * expected/seen/reported/argued/suggested/considered/found/shown/held/
 * regarded to ...") sitting right before the blank is the textbook trigger
 * for a passive infinitive (to be V3 / to have been V3) -- see GERUND &
 * INFINITIVE "passive yapılardan sonra".
 */
const PASSIVE_REPORTING_VERB_RE =
  /\b(is|are|was|were|has been|have been|had been|will be)\s+(believed|known|thought|said|supposed|expected|seen|reported|argued|suggested|considered|found|shown|held|regarded)$/i;

/**
 * Words that, sitting right before the blank, mean "this isn't simply a
 * noun the blank modifies" (determiner, relative pronoun, auxiliary, etc.)
 * -- guards the adjective-clause-reduction fallback from firing on an
 * incomplete or non-noun preceding phrase.
 */
const STOP_WORDS_BEFORE_NOUN = new Set([
  "a",
  "an",
  "the",
  "to",
  "and",
  "or",
  "but",
  "so",
  "yet",
  "nor",
  "which",
  "who",
  "whom",
  "whose",
  "that",
  "this",
  "these",
  "those",
  "is",
  "are",
  "was",
  "were",
  "be",
  "been",
  "being",
  "not",
  "no",
]);

/**
 * Turkish glosses for every cue word/phrase this classifier can surface, so
 * the hint can say "evidence" (kanıt) geçiyor" instead of leaving the
 * learner to look the word up themselves.
 */
const CUE_GLOSSARY: Record<string, string> = {
  already: "zaten, çoktan",
  since: "-den beri",
  "so far": "şimdiye kadar",
  "up to now": "şimdiye kadar",
  yet: "henüz / hâlâ",
  just: "az önce, henüz",
  ever: "hiç",
  lately: "son zamanlarda",
  recently: "yakın zamanda",
  before: "daha önce",
  once: "bir kere; -diğinde",
  "prior to": "-den önce",
  until: "-e kadar",
  "by the time": "o zamana kadar",
  "by then": "o zamana kadar",
  "by next": "bir sonraki ...'e kadar",
  while: "iken, esnasında",
  as: "iken / gibi / olarak",
  when: "-diğinde",
  now: "şimdi",
  currently: "şu anda",
  "at the moment": "şu anda",
  "these days": "bugünlerde",
  nowadays: "günümüzde",
  today: "bugün",
  evidence: "kanıt",
  suggests: "öne sürüyor",
  suggest: "öne sürmek",
  suggested: "öne sürüldü",
  indicates: "gösteriyor",
  indicate: "göstermek",
  indicated: "gösterildi",
  probably: "muhtemelen",
  likely: "muhtemel(en)",
  clearly: "açıkça",
  obviously: "besbelli",
  apparently: "görünüşe göre",
  research: "araştırma",
  researchers: "araştırmacılar",
  soon: "yakında",
  "in the future": "gelecekte",
  "from now on": "bundan böyle",
  // gerund-triggering prepositions
  "instead of": "-mek yerine",
  "in spite of": "-e rağmen",
  despite: "-e rağmen",
  without: "-madan",
  besides: "bunun yanında",
  for: "için",
  of: "-ın/-in",
  in: "içinde / -erek",
  on: "üzerine",
  about: "hakkında",
  by: "ile, tarafından / -erek",
  // infinitive-triggering words
  "in order": "-mek için",
  "so as": "-mek için",
  "made it possible": "mümkün kıldı",
  possible: "mümkün",
  chance: "fırsat",
  attempt: "girişim",
  decided: "karar verdi",
  decide: "karar vermek",
  wanted: "istedi",
  want: "istemek",
  needs: "ihtiyaç duyuyor",
  need: "ihtiyaç duymak",
  needed: "ihtiyaç duydu",
  way: "yol",
  enough: "yeterli",
  effort: "çaba",
  "first person": "ilk kişi",
  enables: "imkan veriyor",
  enable: "imkan vermek",
  enabled: "imkan verdi",
  allows: "izin veriyor",
  allow: "izin vermek",
  allowed: "izin verdi",
  forces: "zorluyor",
  force: "zorlamak",
  forced: "zorladı",
  requires: "gerektiriyor",
  require: "gerektirmek",
  required: "gerektirdi",
  expects: "bekliyor",
  expect: "beklemek",
  expected: "bekledi",
  helps: "yardım ediyor",
  help: "yardım etmek",
  helped: "yardım etti",
  seems: "görünüyor",
  seem: "görünmek",
  seemed: "göründü",
  tends: "eğilimli",
  tend: "eğilimli olmak",
  tended: "eğilim gösterdi",
  manages: "başarıyor",
  manage: "başarmak",
  managed: "başardı",
  fails: "başaramıyor",
  fail: "başaramamak",
  failed: "başaramadı",
  plans: "planlıyor",
  plan: "planlamak",
  planned: "planladı",
  hopes: "umuyor",
  hope: "ummak",
  hoped: "umdu",
  agrees: "kabul ediyor",
  agree: "kabul etmek",
  agreed: "kabul etti",
  offers: "teklif ediyor",
  offer: "teklif etmek",
  offered: "teklif etti",
  chooses: "seçiyor",
  choose: "seçmek",
  chose: "seçti",
  opportunity: "fırsat",
  ability: "yetenek",
  struggle: "mücadele / zorlanmak",
  // gerund-direct-object verbs
  facilitates: "kolaylaştırıyor",
  facilitate: "kolaylaştırmak",
  facilitated: "kolaylaştırdı",
  involves: "içeriyor",
  involve: "içermek",
  involved: "içerdi",
  entails: "gerektiriyor",
  entail: "gerektirmek",
  entailed: "gerektirdi",
  necessitates: "zorunlu kılıyor",
  necessitate: "zorunlu kılmak",
  necessitated: "zorunlu kıldı",
};

function glossFor(cueText: string): string | null {
  const normalized = cueText.trim().toLowerCase();
  if (CUE_GLOSSARY[normalized]) return CUE_GLOSSARY[normalized];
  if (/^by\s+(about\s+)?(the\s+(early|late|mid)\s+)?\d/.test(normalized)) {
    return "belirli bir geçmiş zamana kadar (zaman ifadesi)";
  }
  return null;
}

interface TenseCueRule {
  test: (patternLabel: string) => boolean;
  cues: RegExp[];
}

/**
 * Sentence-wide signal words/phrases that typically justify each tense or
 * modal-aspect category. Order matters: more specific categories (e.g.
 * "Perfect Continuous") are checked by the caller before their simpler
 * counterpart, but within one category the cue list itself is also ordered
 * from most to least specific.
 */
const TENSE_CUE_RULES: TenseCueRule[] = [
  {
    test: (l) => l.includes("Past Perfect Continuous"),
    cues: [/\bby the time\b/i, /\bsince\b/i, /\bfor\s+\w+\s+(years?|months?|days?)\b/i, /\bbefore\b/i],
  },
  {
    test: (l) => l.includes("Past Perfect"),
    cues: [
      /\bby\s+(about\s+)?(the\s+(early|late|mid)\s+)?\d[\d,]*\s*(bce|bc|ad)?\b/i,
      /\bby the time\b/i,
      /\balready\b/i,
      /\bnever\b.{0,20}\bbefore\b/i,
      /\bprior to\b/i,
      /\bonce\b/i,
      /\buntil\b/i,
      /\bbefore\b/i,
    ],
  },
  {
    test: (l) => l.includes("Present Perfect Continuous"),
    cues: [/\bsince\b/i, /\bfor\s+\w+\s+(years?|months?|days?)\b/i, /\blately\b/i, /\brecently\b/i],
  },
  {
    test: (l) => l.includes("Present Perfect"),
    cues: [
      /\bso far\b/i,
      /\bup to now\b/i,
      /\bsince\b/i,
      /\byet\b/i,
      /\balready\b/i,
      /\brecently\b/i,
      /\bfor\s+\w+\s+(years?|months?|days?)\b/i,
      /\bjust\b/i,
      /\bever\b/i,
      /\blately\b/i,
    ],
  },
  {
    test: (l) => l.includes("Future Perfect"),
    cues: [/\bby the time\b/i, /\bby then\b/i, /\bby\s+\d{4}\b/i, /\bby next\b/i],
  },
  {
    test: (l) => l.includes("Future"),
    cues: [/\bsoon\b/i, /\bin the future\b/i, /\bfrom now on\b/i],
  },
  {
    test: (l) => l.includes("Past Continuous"),
    cues: [/\bwhile\b/i, /\bas\b/i, /\bwhen\b/i],
  },
  {
    test: (l) => l.includes("Present Continuous") || l.includes("Şimdiki Zaman"),
    cues: [/\bnow\b/i, /\bcurrently\b/i, /\bat the moment\b/i, /\bthese days\b/i, /\bnowadays\b/i, /\btoday\b/i],
  },
  {
    test: (l) => l.startsWith("Simple Present"),
    cues: [
      /\bgenerally\b/i,
      /\btypically\b/i,
      /\busually\b/i,
      /\balways\b/i,
      /\boften\b/i,
      /\bregularly\b/i,
      /\bevery\s+\w+\b/i,
      /\beach\s+\w+\b/i,
      /\bas a rule\b/i,
      /\bdate(s)? back\b/i,
    ],
  },
  // Deliberately no rule for "modal + have ...": every distractor for a
  // modal-choice blank already shares the same have(-been)-V3 aspect by
  // construction (only the modal word itself differs), so no sentence word
  // "causes" that shape -- claiming one (e.g. "evidence" appearing
  // somewhere) would be a non sequitur. Which specific modal is correct is
  // a meaning call (certainty/possibility/advice), not a structural one, so
  // this category intentionally falls through to "no cue found" below.
];

/** Returns the "----" occurrences' start indices in order, so a blank's local context can be sliced out. */
function blankPositions(promptText: string): number[] {
  const positions: number[] = [];
  let idx = -1;
  while ((idx = promptText.indexOf("----", idx + 1)) !== -1) positions.push(idx);
  return positions;
}

/** The raw text between the previous blank (or sentence start) and blank `blankIndex`. */
function precedingContext(promptText: string, blankIndex: number): string {
  const positions = blankPositions(promptText);
  const blankStart = positions[blankIndex];
  if (blankStart === undefined) return "";
  const previousEnd = blankIndex === 0 ? 0 : positions[blankIndex - 1] + 4;
  return promptText.slice(previousEnd, blankStart).trim();
}

export interface ContextCue {
  text: string;
  reason: string;
  /** Turkish meaning of the cue word/phrase itself, when known -- e.g. "evidence" -> "kanıt". */
  meaning: string | null;
  /**
   * True when this specific cue IS a Reductions trigger (adjective-clause,
   * bağlaç, comma, or superlative/ordinal kısaltması) -- as opposed to a
   * plain Gerund & Infinitive trigger (preposition+Ving, passive reporting
   * verb+to V1) that happens to produce the same surface shape. Drives
   * whether "reductions" gets added to this blank's topic list regardless
   * of where in the sentence the blank sits.
   */
  isReduction?: boolean;
}

/**
 * Finds the word/phrase in the sentence that actually justifies the
 * expected pattern for this blank -- answers "based on what?" rather than
 * just naming the shape. Gerund/infinitive patterns look at the word
 * immediately preceding the blank (prepositions trigger a gerund, certain
 * adjectives/nouns trigger an infinitive); tense/modal patterns scan the
 * whole sentence for a recognised time/aspect signal word.
 */
export function findContextCue(promptText: string, pattern: string, blankIndex: number): ContextCue | null {
  const isGerund = pattern.includes("Ving") || pattern.includes("ulaç") || pattern.startsWith("being");
  const isInfinitive = pattern.includes("mastar");

  if (isGerund || isInfinitive) {
    const rawSlice = precedingContext(promptText, blankIndex);
    const endsWithComma = /,\s*$/.test(rawSlice);
    const beforeRaw = rawSlice.replace(/[.,;:]+$/, "");
    const before = beforeRaw.toLowerCase();
    const isSentenceInitial = blankPositions(promptText)[blankIndex] === 0;

    if (isGerund) {
      // A blank right after a COMMA (not after a specific noun or
      // preposition) is its own Reductions case: a non-restrictive
      // participial clause describing the whole preceding clause, not an
      // adjective clause modifying the noun right before the comma --
      // and crucially "to V1" is NOT an option here ("to" kısaltması
      // olmaz after a comma), only Ving/having V3 (active) or
      // V3/being V3 (passive).
      if (endsWithComma) {
        return {
          text: ",",
          reason:
            "virgülden hemen sonra geldiği için zarf niteliğinde bir ulaç (Ving/having V3 aktif, V3/being V3 pasif) kullanılıyor -- virgülden sonra 'to' ile kısaltma yapılmaz",
          meaning: null,
          isReduction: true,
        };
      }
      // A preposition must sit directly before the gerund -- no object can
      // come between them -- so only the end of the preceding text counts.
      for (const cue of GERUND_PRECEDING_CUES) {
        if (before === cue || before.endsWith(" " + cue)) {
          return { text: cue, reason: "edattan hemen sonra fiil Ving (gerund) alır", meaning: glossFor(cue) };
        }
      }
      // A verb that takes a gerund as its direct object, nothing in
      // between ("facilitates determining...", "involves collecting...").
      for (const cue of GERUND_DIRECT_VERB_CUES) {
        if (before === cue || before.endsWith(" " + cue)) {
          return {
            text: cue,
            reason: "bu fiil nesnesini doğrudan Ving (gerund) olarak alır",
            meaning: glossFor(cue),
          };
        }
      }
      // A reduced adverbial clause: the conjunction itself sits right
      // before the blank (sentence-initial or not) once its subject+be
      // has been dropped -- "Before going to bed...", "Since it was
      // founded..." -> "Founded on strong principles...".
      for (const cue of GERUND_REDUCTION_CONJUNCTIONS) {
        if (before === cue || before.endsWith(" " + cue)) {
          return {
            text: cue,
            reason: "bu bağlaçtan hemen sonra Ving/having V3 (aktif) veya V3/being V3 (pasif) ile BAĞLAÇ KISALTMASI yapılır",
            meaning: glossFor(cue),
            isReduction: true,
          };
        }
      }
      // No preposition/conjunction/comma right before it, and this isn't
      // the start of the sentence/clause -> the blank is almost certainly
      // an ADJECTIVE CLAUSE reduction modifying the noun phrase it follows
      // ("historical sources ---- to a kingdom" = "sources that refer to").
      if (!isSentenceInitial && beforeRaw) {
        const words = beforeRaw.split(/\s+/).filter(Boolean);
        const lastWord = (words[words.length - 1] ?? "").toLowerCase();
        const isFunctionWord = STOP_WORDS_BEFORE_NOUN.has(lastWord);
        if (!isFunctionWord && words.length > 0) {
          const nounPhrase = words.slice(-2).join(" ");
          // Say *why* it's active or passive here specifically, not just
          // the abstract rule -- the noun phrase either performs the verb
          // itself (active -> Ving) or has the verb done to it (passive -> V3).
          const voiceNote = pattern.includes("edilgen")
            ? `“${nounPhrase}” burada eyleme maruz kaldığı için (pasif) V3 kullanılıyor`
            : `“${nounPhrase}” burada eylemi kendisi yaptığı için (aktif) Ving kullanılıyor`;
          return {
            text: nounPhrase,
            reason: `bu isim öbeğinden hemen sonra geldiği için ADJECTIVE CLAUSE KISALTMASI yapılıyor; ${voiceNote}`,
            meaning: null,
            isReduction: true,
          };
        }
      }
    } else {
      // A passive reporting verb (is known/believed/thought/said/
      // supposed/expected... ) right before the blank triggers an
      // infinitive regardless of whether the embedded verb itself ends up
      // active ("is thought to have arrived") or passive ("is known to
      // have been built") -- the trigger is the reporting verb, not the
      // embedded verb's voice.
      if (PASSIVE_REPORTING_VERB_RE.test(before)) {
        const match = before.match(PASSIVE_REPORTING_VERB_RE);
        const text = match ? match[0] : before;
        return {
          text,
          reason: "pasif bildirme fiilinden (is known/believed/thought/said...) hemen sonra mastar (to V1) gelir",
          meaning: null,
        };
      }
      // "the first/only/best/most... to V1" -- Reductions' superlative/
      // ordinal trigger, which can sit several words before the blank
      // ("the first person to set foot...").
      const superlativeMatch = beforeRaw.match(SUPERLATIVE_OR_ORDINAL_RE);
      if (superlativeMatch) {
        return {
          text: superlativeMatch[0],
          reason: "superlative/sıra sayısından sonra to V1 (aktif) / to be V3 (pasif) gelir (Reductions)",
          meaning: null,
          isReduction: true,
        };
      }
      // Infinitive triggers are usually a verb/adjective/noun earlier in the
      // clause with an object in between ("enable groups to support",
      // "made it possible to cure") -- so search anywhere in the preceding
      // text, preferring the longest/most specific match.
      const sorted = [...INFINITIVE_PRECEDING_CUES].sort((a, b) => b.length - a.length);
      for (const cue of sorted) {
        const cueRegex = new RegExp(`\\b${cue.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`);
        if (cueRegex.test(before)) {
          return { text: cue, reason: "bu ifadeden sonra genellikle to V1 (mastar) gelir", meaning: glossFor(cue) };
        }
      }
    }
    return null;
  }

  for (const rule of TENSE_CUE_RULES) {
    if (!rule.test(pattern)) continue;
    for (const cueRegex of rule.cues) {
      const match = promptText.match(cueRegex);
      if (match) {
        return { text: match[0], reason: "cümlede bu zaman/kip ifadesi geçiyor", meaning: glossFor(match[0]) };
      }
    }
    // Matched the category but found no literal cue word in the sentence.
    return null;
  }

  return null;
}

interface BlankComparison {
  correctPattern: string;
  eliminatedLetters: string[];
  /** Distinct pattern labels the eliminated options actually have, so the UI can name them instead of just saying "different". */
  eliminatedPatterns: string[];
  keptLetters: string[];
}

/**
 * For blank `blankIndex` (0-based), compares every option's pattern against
 * the correct option's pattern. Shared by {@link buildBlankHint} (per-blank
 * elimination for the question card) and {@link getQuestionTopicDetails}
 * (so the Konu Tekrarı panel's text can stay consistent with it instead of
 * independently guessing whether anything actually got eliminated).
 */
function compareBlankPatterns(
  options: { letter: string; text: string }[],
  correctLetter: string,
  blankIndex: number,
): BlankComparison | null {
  const correctOption = options.find((o) => o.letter === correctLetter);
  if (!correctOption) return null;
  const correctBlanks = splitBlanks(correctOption.text);
  const correctPhrase = correctBlanks[blankIndex];
  if (correctPhrase === undefined) return null;
  const correctPattern = classifyForm(correctPhrase);

  const eliminatedLetters: string[] = [];
  const keptLetters: string[] = [];
  const eliminatedPatterns = new Set<string>();
  for (const option of options) {
    if (option.letter === correctLetter) continue;
    const blanks = splitBlanks(option.text);
    const phrase = blanks[blankIndex];
    if (phrase === undefined) continue;
    const pattern = classifyForm(phrase);
    if (pattern === correctPattern) {
      keptLetters.push(option.letter);
    } else {
      eliminatedLetters.push(option.letter);
      eliminatedPatterns.add(pattern);
    }
  }

  return { correctPattern, eliminatedLetters, eliminatedPatterns: Array.from(eliminatedPatterns), keptLetters };
}

export interface BlankHint {
  blankIndex: number;
  correctPattern: string;
  eliminatedLetters: string[];
  eliminatedPatterns: string[];
  keptLetters: string[];
  cue: ContextCue | null;
}

export function buildBlankHint(
  options: { letter: string; text: string }[],
  correctLetter: string,
  blankIndex: number,
  promptText: string,
): BlankHint | null {
  const comparison = compareBlankPatterns(options, correctLetter, blankIndex);
  if (!comparison) return null;
  const cue = findContextCue(promptText, comparison.correctPattern, blankIndex);
  return { blankIndex, ...comparison, cue };
}

/** How many blanks this question has, based on the correct option's "/"-separated parts. */
export function countBlanks(options: { letter: string; text: string }[], correctLetter: string): number {
  const correctOption = options.find((o) => o.letter === correctLetter);
  if (!correctOption) return 1;
  return splitBlanks(correctOption.text).length;
}

/** Maps one blank's pattern label (+ its cue, if any) to the topic(s) its grammar belongs to. */
function topicsForPattern(pattern: string, cue: ContextCue | null): TopicId[] {
  const topics: TopicId[] = [];

  if (pattern.includes("modal")) {
    topics.push(pattern.includes("have") ? "modals-perfect" : "modals");
  } else if (pattern.includes("mastar") || pattern.includes("ulaç") || pattern.includes("Ving")) {
    topics.push("gerund-infinitive");
  } else {
    // Plain tense label (Simple/Continuous/Perfect, active or passive).
    topics.push("tenses");
  }

  if (pattern.includes("edilgen") || pattern.includes("Edilgen")) {
    topics.push("passive");
  }

  // Reductions is a distinct topic from plain Gerund & Infinitive even
  // though it produces the same Ving/V3/to-V1 surface shapes -- it applies
  // whenever the *actual reason* this blank needs that shape is a
  // kısaltma (adjective-clause, bağlaç, comma, or superlative/ordinal),
  // which can happen anywhere in the sentence, not just at the very start.
  if (cue?.isReduction) {
    topics.push("reductions");
  }

  return topics;
}

export interface BlankTopicDetail {
  blankIndex: number;
  pattern: string;
  cue: ContextCue | null;
  topics: TopicId[];
  eliminatedLetters: string[];
  eliminatedPatterns: string[];
}

/**
 * Per-blank breakdown of pattern + cue + which topic(s) it belongs to --
 * the data the "Konu Tekrarı" panel needs to show a question-specific red
 * callout ("bu soruda 2. boşlukta Ving aranıyor, çünkü...") above each
 * topic's generic bullet list, instead of just the generic recap alone.
 * Includes the same elimination comparison {@link buildBlankHint} uses, so
 * the panel's text can never claim "all options share this" while also
 * claiming "these specific options get eliminated for being different".
 */
export function getQuestionTopicDetails(
  options: { letter: string; text: string }[],
  correctLetter: string,
  promptText: string,
): BlankTopicDetail[] {
  const correctOption = options.find((o) => o.letter === correctLetter);
  if (!correctOption) return [];
  const blanks = splitBlanks(correctOption.text);

  return blanks.map((phrase, index) => {
    const pattern = classifyForm(phrase);
    const cue = findContextCue(promptText, pattern, index);
    const comparison = compareBlankPatterns(options, correctLetter, index);
    return {
      blankIndex: index,
      pattern,
      cue,
      topics: topicsForPattern(pattern, cue),
      eliminatedLetters: comparison?.eliminatedLetters ?? [],
      eliminatedPatterns: comparison?.eliminatedPatterns ?? [],
    };
  });
}

/**
 * Every topic (Tenses / Modals / Perfect Modals / Passive / Gerund &
 * Infinitive / Reductions) actually relevant to this question's blanks --
 * derived from the same pattern classification the hints use, so the
 * "Konu Tekrarı" panel never needs a hand-tagged topic list per question.
 */
export function getQuestionTopics(
  options: { letter: string; text: string }[],
  correctLetter: string,
  promptText: string,
): TopicId[] {
  const details = getQuestionTopicDetails(options, correctLetter, promptText);
  const topics = new Set<TopicId>();
  details.forEach((d) => d.topics.forEach((t) => topics.add(t)));
  return Array.from(topics);
}

/**
 * Plain-text "bu boşlukta ... yapısı aranıyor, çünkü ..." sentence, shared
 * by the hint box and the topic panel. Built from two INDEPENDENT parts so
 * one can never contradict the other:
 *
 *  1. "why sentence" -- why the CORRECT option's shape fits here, whether
 *     or not that shape also happens to eliminate anything. A modal blank
 *     with zero elimination still gets a real answer ("the modal choice is
 *     a meaning call"), and a Simple-Present blank with no literal cue word
 *     still gets a real answer ("no time adverb, but a plural/general
 *     subject implies present") instead of silently skipping straight to
 *     the elimination list.
 *  2. "elimination sentence" -- which specific competing shapes get ruled
 *     out, named explicitly, or an honest "doesn't eliminate anything
 *     alone" note when nothing does.
 */
export function describeBlankReason(detail: BlankTopicDetail, blankCount: number): string {
  const prefix = blankCount > 1 ? `${detail.blankIndex + 1}. boşlukta ` : "Bu boşlukta ";
  const base = `${prefix}${detail.pattern} yapısı aranıyor`;

  let whySentence: string;
  if (detail.cue) {
    const meaning = detail.cue.meaning ? ` (${detail.cue.meaning})` : "";
    whySentence = `, çünkü cümlede “${detail.cue.text}”${meaning} geçiyor (${detail.cue.reason}).`;
  } else if (detail.pattern.includes("modal")) {
    // Every modal option shares the same aspect (V1 / have V3 / be Ving...)
    // by construction -- no sentence word "causes" that aspect, only the
    // choice of *which* modal (certainty/possibility/advice) is meaning-driven.
    whySentence =
      "; cümlede tek bir tetikleyici kelime yok -- hangi modalin (must/may/should/would...) doğru olduğu kesinlik/olasılık/tavsiye gibi ANLAM farkına bağlıdır.";
  } else if (detail.pattern.startsWith("Simple Present")) {
    // A bare V1 with no modal, no -s, and no literal time adverb is still
    // diagnosable: it's the generic/habitual-fact present, usually signalled
    // structurally (plural subject, no time marker) rather than by one word.
    whySentence =
      "; cümlede açık bir zaman zarfı yok, ama fiilin yalın haliyle genel bir durumu/yeteneği anlattığı ve özne üçüncü tekil şahıs olmadığı için (-s almıyor) şimdiki zamanın yalın hali kullanılıyor.";
  } else {
    whySentence = " (cümlede bunu işaret eden net bir ipucu kelimesi yok, yapı bağlamdan çıkarılıyor).";
  }

  let elimSentence: string;
  if (detail.eliminatedLetters.length > 0) {
    const isSingle = detail.eliminatedLetters.length === 1;
    const letters = detail.eliminatedLetters.join(", ");
    elimSentence = isSingle
      ? ` Bu, ${detail.eliminatedPatterns.join(" / ")} kalıbındaki ${letters} şıkkından farklı bir yapı olduğu için o elenir.`
      : ` Bu, ${detail.eliminatedPatterns.join(" / ")} kalıbındaki ${letters} şıklarından farklı bir yapı olduğu için onlar elenir.`;
  } else if (detail.pattern.includes("modal")) {
    elimSentence = " Ama bu yapıyı tüm şıklar zaten paylaşıyor, tek başına hiçbirini elemez.";
  } else {
    elimSentence = " Şıkların çoğu bu yapıya uyduğu için bu boşluk tek başına elemeye yetmiyor -- anlama bak.";
  }

  return `${base}${whySentence}${elimSentence}`;
}
