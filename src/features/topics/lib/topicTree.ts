import type { TopicId } from "@/features/topics/lib/topicNotes";

export interface TopicLeaf {
  /** The single bite-sized fact ("hap bilgi") -- one rule, one line. */
  fact: string;
  /** Optional cited real-exam example backing the fact. */
  example?: string;
}

export interface TopicBranch {
  label: string;
  /** Short one-line gist shown next to the branch label when collapsed. */
  gist?: string;
  leaves: TopicLeaf[];
}

export interface TopicRootNode {
  id: TopicId;
  icon: string;
  label: string;
  color: string;
  summary: string;
  branches: TopicBranch[];
}

/**
 * Whole-to-parts grammar map: root (the 5 exam topics) -> branches (the
 * sub-rules inside each topic) -> leaves (one-line, exam-tested facts, some
 * with a cited real YDS/YÖKDİL question). Content distilled from "ÖSYM'nin
 * Şifresi" -- a question-by-question analysis of the 117 real questions in
 * "SON 11 YILIN ÇIKMIŞ TENSE - MODALS - PASSIVE - GERUND & INFINITIVE -
 * REDUCTIONS SORULARI (2015-2026)" -- plus the TOPIC_NOTES recaps.
 */
export const TOPIC_TREE: TopicRootNode[] = [
  {
    id: "tenses",
    icon: "⏳",
    label: "Tenses",
    color: "#2563eb",
    summary: "Zamanlar arası ilişki: hangi eylem önce, hangisi sonra, hangisi hâlâ sürüyor?",
    branches: [
      {
        label: "Simple Past ↔ Past Perfect",
        gist: "iki geçmiş olaydan önce biteni had V3 alır",
        leaves: [
          {
            fact: "by the time / before / until / when / once + Simple Past, ana cümle had V3 alır (önce biten eylem).",
            example: "111. By the time Alexander the Great passed away..., he had created the largest empire... (2026 YDT)",
          },
          {
            fact: "'by + geçmiş tarih' (by 500 BCE, by 2.5 million years ago) + had V3 kalıbı 'double past' olarak sık çıkar.",
            example: "106. By 500 BCE, well-established Greek city-states had placed colonies... which became quite prosperous in time. (2026 Nisan YDS)",
          },
          {
            fact: "Salt bir dönem/tarih adı (BCE, 'in the 20th century') zaman bağlacı OLMADAN geçiyorsa Past Perfect şart değildir, düz Simple Past yeterlidir.",
            example: "14. By about 7000 BCE, the tools and skills of Stone Age people had advanced... (2024 YDT) -- burada 'by' zaman bağlacı rolünde, had advanced doğru.",
          },
        ],
      },
      {
        label: "Simple Past ↔ Present Perfect",
        gist: "since + V2 (yan) + has/have V3 (ana)",
        leaves: [
          {
            fact: "since + özne + Simple Past (tek seferlik geçmiş olay) → ana cümle Present Perfect ya da süreklilik zamanı alır.",
            example: "32. Since Gottfried Wilhelm Leibniz kept many of his most powerful ideas..., the understanding of his philosophy continues to be controversial. (2022 Nisan YDS)",
          },
          {
            fact: "so far, up to now, recently, lately, already, yet, just, ever, for+süre → Present Perfect (have/has V3).",
            example: "43. Recently, nutritional scientists have uncovered strong evidence that... (2021 Ekim YDS)",
          },
          {
            fact: "'for almost as long as + Present Perfect' kalıbında her iki fiil de Present Perfect olabilir (süregelen karşılaştırma).",
            example: "104. Onion has been used as a food source... for almost as long as humans have been keeping written records. (2025 YÖKDİL Sağlık)",
          },
        ],
      },
      {
        label: "Used to / Would (geçmiş alışkanlık)",
        gist: "durum fiiliyle sadece used to; tek seferlikte hiçbiri",
        leaves: [
          {
            fact: "be/have/know/like gibi DURUM fiilleriyle sadece 'used to' kullanılır, 'would' kullanılmaz.",
          },
          {
            fact: "Tekrarlanan EYLEM fiilleriyle hem 'used to' hem 'would' olur; ama cümlede TEK SEFERLİK belirli bir olay anlatılıyorsa ikisi de yanlıştır, düz Simple Past gerekir.",
            example: "65. ...the Latvian-American Annie Kopchovsky who received financial sponsorship in return for hanging an advertised placard... (2018 YDT)",
          },
        ],
      },
      {
        label: "Future in the Past",
        gist: "geçmişten bakınca gelecek olan plan",
        leaves: [
          { fact: "was/were to + V1: geçmişte planlanmış, kaderi/akışı önceden belirlenmiş eylem." },
          { fact: "was/were going to + V1: geçmişte niyet edilen ama sonucu belirsiz/değişen eylem." },
        ],
      },
      {
        label: "Karma Anlatı Zamanları",
        gist: "tense + modal + perfect iç içe geçer",
        leaves: [
          {
            fact: "'It had been + süre + since + Simple Past, when + Simple Past' kalıbı: since'li yan cümle ve ana olay genelde ikisi de Simple Past'tir.",
            example: "94. It had been fourteen years since his last feature film... when David Lean returned to filmmaking... (2015 YDS İlkbahar)",
          },
          {
            fact: "İki boşluklu sorularda boşluklar birbiriyle ZAMAN OLARAK tutarlı olmalı: biri geçmişse diğeri de mantıken ona göre önce/sonra/eşzamanlı olmalı.",
          },
        ],
      },
    ],
  },
  {
    id: "modals",
    icon: "🧭",
    label: "Modals",
    color: "#7c3aed",
    summary: "Şimdiki zamanda yetenek, olasılık, tavsiye, zorunluluk anlamı veren yardımcı fiiller.",
    branches: [
      {
        label: "Anlam Kategorileri",
        gist: "can/may/should/must -- hangisi hangi anlamı verir",
        leaves: [
          { fact: "can / could: yetenek, izin, genel olasılık." },
          { fact: "may / might / could: şimdiki/gelecek ihtimal (could, may/might'tan biraz daha zayıf ihtimal)." },
          { fact: "should / ought to: tavsiye, beklenti ('normalde böyle olur')." },
          { fact: "must / have to / need to: zorunluluk, güçlü gereklilik." },
        ],
      },
      {
        label: "Yapısal Varyantlar",
        gist: "modal + V1 / be Ving / be V3",
        leaves: [
          { fact: "modal + V1: yalın şimdiki zaman anlamı." },
          { fact: "modal + be + Ving: konuşma anında süren eylem yorumu (must be studying = şu an çalışıyor olmalı)." },
          {
            fact: "modal + be + V3: edilgen şimdiki modal.",
            example: "16. ...it can be lessened with biochemical or lifestyle changes... (2025 Mart YDS)",
          },
        ],
      },
      {
        label: "Karar Verme İpuçları",
        gist: "yapı şıkları eler, anlam modalı seçer",
        leaves: [
          { fact: "Hangi modal (must/may/should...) doğru -- bu ANLAM'a bağlıdır; yapı (V1 / be Ving / be V3) şıkları elemede daha güvenilirdir." },
          {
            fact: "'so that', 'in order to', 'for X to succeed' gibi amaç ifadeleriyle aynı cümlede genelde zorunluluk/yeterlilik modali geçer.",
            example: "5. ...they must improve their telecommunications infrastructure... (2025 Temmuz YDS)",
          },
        ],
      },
    ],
  },
  {
    id: "modals-perfect",
    icon: "⏮️",
    label: "Perfect Modals",
    color: "#9333ea",
    summary: "Modal + have V3: geçmiş bir eylem hakkında şimdiki yorum/çıkarım.",
    branches: [
      {
        label: "Kesinlik / İhtimal Dereceleri",
        gist: "must > may/might/could > can't",
        leaves: [
          { fact: "must have V3 = yapmış olmalı (güçlü, kanıta dayalı çıkarım)." },
          {
            fact: "may / might / could have V3 = yapmış olabilir (zayıf ihtimal, kanıt belirsiz).",
            example: "1. ...which implies that this area may have been a kingdom..., but there is no evidence to support this... (2025 YDT)",
          },
          { fact: "can't / couldn't have V3 = yapmış olamaz (imkânsız, olumsuz kesinlik)." },
        ],
      },
      {
        label: "Tavsiye / Fırsat Kaçırma",
        gist: "should have, could have, needn't have",
        leaves: [
          { fact: "should / ought to have V3 = yapmalıydın ama yapmadın (eleştiri)." },
          { fact: "shouldn't have V3 = yapmamalıydın ama yaptın." },
          { fact: "could have V3 = yapabilirdi ama yapmadı (kaçan fırsat)." },
          { fact: "needn't have V3 = yapmana gerek yoktu ama yaptın (gereksiz eylem)." },
        ],
      },
      {
        label: "Pasif Hali",
        gist: "modal + have been + V3",
        leaves: [
          { fact: "should have been V3 = bitirilmiş olmalıydı (edilgen eleştiri/beklenti)." },
          { fact: "must have been V3 = yapılmış olmalı (edilgen güçlü çıkarım)." },
        ],
      },
      {
        label: "Cümle İçi Zıtlık Sinyali",
        gist: "but/however iki kesinlik derecesini karşılaştırır",
        leaves: [
          { fact: "'but / however / yet' bağlaçları genelde cümlede İKİ farklı kesinlik derecesi kurar: biri kanıtlı (must/has), diğeri belirsiz (may/might/could)." },
        ],
      },
    ],
  },
  {
    id: "passive",
    icon: "🪞",
    label: "Passive Voice",
    color: "#dc2626",
    summary: "Özne eylemi yapan değil, eylemin kendisine yapıldığı yapı: be + V3.",
    branches: [
      {
        label: "Pasif Olup Olmama Testi",
        gist: "nesne alan fiil pasif olabilir",
        leaves: [
          { fact: "Fiil nesne alıyorsa (geçişli) pasif yapılabilir; geçişsiz fiiller (sleep, run, shine...) PASİF OLAMAZ." },
          { fact: "Boşluktan hemen sonra bir NESNE varsa → aktif; nesne yoksa ve hemen ardından by/to/in gibi bir preposition geliyorsa → pasif ihtimali çok yüksek." },
          { fact: "Pratik test: 'özne bunu kendisi yapıyor mu, yoksa eylem ona mı yapılıyor?' -- cevap ikincisiyse pasif gerekir." },
        ],
      },
      {
        label: "Zamana Göre Pasif Formüller",
        gist: "be V3 her zamanda farklı şekil alır",
        leaves: [
          { fact: "Simple Present/Past: is/are V3 -- was/were V3." },
          {
            fact: "Present Perfect / Past Perfect: has/have been V3 -- had been V3.",
            example: "109. ...a patch of clay had been heated with repeated fire-use in the same location. (2026 YDT)",
          },
          { fact: "Modal + pasif: modal + be V3 (şimdiki) -- modal + have been V3 (geçmişe yönelik)." },
        ],
      },
      {
        label: "Raporlama Pasifi",
        gist: "is said/thought/believed to (have) V3",
        leaves: [
          { fact: "'It is said/believed/thought/known/argued that...' kalıbı yüksek ihtimalle pasiftir." },
          {
            fact: "'is thought/believed/known to V1' (eşzamanlı) ↔ 'to have (been) V3' (bildirilen andan ÖNCE biten eylem).",
            example: "51. ...Homo sapiens is thought to have arrived in Europe... (2020 Eylül YDS) -- varış, 'is thought' anından önce bittiği için perfect infinitive.",
          },
        ],
      },
      {
        label: "Causative-Benzeri Pasif",
        gist: "make it possible to / enable sb to be V3",
        leaves: [
          {
            fact: "'enable/allow sb to be V3' -- asıl eylem pasif olabilir, enable/allow'un kendisi aktif kalır.",
            example: "90. ...enables new products to be developed more rapidly... (2016 YDS Sonbahar)",
          },
        ],
      },
    ],
  },
  {
    id: "gerund-infinitive",
    icon: "🔁",
    label: "Gerund & Infinitive",
    color: "#059669",
    summary: "Bir fiilin isim (Ving) ya da mastar (to V1) hâline dönüşmesi -- hangi tetikleyici hangisini ister.",
    branches: [
      {
        label: "Gerund (Ving) Tetikleyicileri",
        gist: "belirli fiil / preposition / iyelik + Ving",
        leaves: [
          { fact: "Belirli fiillerden sonra: enjoy, avoid, consider, admit, finish, risk, practise..." },
          { fact: "Nesnesini doğrudan Ving olarak alan fiiller: facilitate, involve, entail, necessitate (aralarına nesne girmez).", example: "102. ...equipment facilitates determining the location of a transmitter... (2025 YÖKDİL Fen)" },
          { fact: "PREPOSITION'dan hemen sonra: in, on, at, for, by, about, without, despite, instead of, in spite of, prior to..." },
          { fact: "İyelik eki + Ving: my/his/Fatih's + Ving." },
          { fact: "Kalıplaşmış ifadeler: it's no use/worth, can't help, have difficulty, busy, spend time, go+hobi, look forward to, be/get used to, object to." },
        ],
      },
      {
        label: "Infinitive (to V1) Tetikleyicileri",
        gist: "belirli fiil / sıfat / passive / superlative",
        leaves: [
          { fact: "Belirli fiillerden sonra: decide, agree, manage, enable, expect, hesitate..." },
          { fact: "TÜM sıfatlardan sonra: important, eager, likely, essential..." },
          { fact: "PASSIVE yapılardan sonra: is known/believed/thought to V1." },
          { fact: "superlative / sıra sayılarından sonra: the first/best/only... to V1." },
          { fact: "Soru kelimelerinden sonra: what/how/where to V1." },
          { fact: "Amaç bildirirken: to, in order to, so as to, in an effort to -- cümle başında da sık çıkar.", example: "17. To achieve the optimum growth from a seed, it must be planted at a specific depth... (2025 Mart YDS)" },
          { fact: "fiil + isim + to V1: told/asked/advised someone to V1 (causative have/make/let hariç); for+isim+to V1." },
        ],
      },
      {
        label: "Zaman / Edilgenlik Varyantları",
        gist: "having V3, to have V3, being V3...",
        leaves: [
          { fact: "having V3 = aktif ulaç (önce biten eylem)." },
          { fact: "having been V3 = pasif + önce biten eylem." },
          { fact: "being V3 = pasif ulaç (eşzamanlı)." },
          { fact: "to have V3 = mastarın geçmişi (aktif, önce biten)." },
          { fact: "to have been V3 = pasif mastarın geçmişi." },
          { fact: "to be V3 = pasif mastar (eşzamanlı)." },
          { fact: "to be Ving = sürerlilik mastarı (nadir)." },
        ],
      },
      {
        label: "Anlam Değiştiren Fiiller",
        gist: "stop/remember/try + Ving ≠ + to V1",
        leaves: [
          { fact: "stop Ving = yapmayı bırakmak ↔ stop to V1 = -mek için durmak." },
          { fact: "remember Ving = yaptığını hatırlamak ↔ remember to V1 = yapmayı (unutmadan) hatırlamak." },
          { fact: "try Ving = deneme amaçlı yapmak ↔ try to V1 = yapmaya çalışmak (zor bir şeyi başarmaya çalışmak)." },
        ],
      },
    ],
  },
  {
    id: "reductions",
    icon: "✂️",
    label: "Reductions",
    color: "#ea580c",
    summary: "Bir yan cümleyi bağlaç+özne+fiil yerine tek bir participle ile kısaltma.",
    branches: [
      {
        label: "Adjective Clause Kısaltması",
        gist: "isimden hemen sonra: aktif Ving, pasif V3",
        leaves: [
          { fact: "Boşluk bir İSİMDEN hemen sonra geliyorsa, who/which/that + be atılıp fiil participle'a çevrilir." },
          { fact: "İsim eylemi kendisi yapıyorsa (aktif) → Ving; isme eylem yapılıyorsa (pasif) → V3." },
          {
            fact: "Örnek pasif adjective clause kısaltması: 'historical sources referring to a Memphite kingdom' = 'sources that refer to...'",
          },
        ],
      },
      {
        label: "Bağlaç (Zarf Cümleciği) Kısaltması",
        gist: "özne aynıysa bağlaç+özne+be düşer",
        leaves: [
          { fact: "İki cümlenin öznesi AYNI olmalı; aksi halde kısaltma yapılamaz." },
          { fact: "Zaman bağlaçları (after/before/when) ATILMAZ, bağlaç kelimesi kalır; sadece özne+be düşer.", example: "79. ...After emerging victorious from World War I, structural problems... plunged Great Britain into crisis... (2018 YDS Sonbahar)" },
          { fact: "Zıtlık bağlaçları (although/though) da ATILMAZ." },
          { fact: "Sebep bağlaçları (because/since/as) ise tamamen ATILIR, sadece participle kalır." },
        ],
      },
      {
        label: "Zaman Farkı Kısaltması",
        gist: "önce biten eylem: having (been) + V3",
        leaves: [
          { fact: "Yan cümledeki eylem ana cümledekinden ÖNCE bitmişse: aktifte having + V3, pasifte having been + V3." },
          {
            fact: "'Having been defeated..., X attacked Y' -- önce yenilmiş (pasif, önceki olay), sonra saldırmış (aktif, eşzamanlı → attacking).",
            example: "76. Having been defeated by a Roman-Goth coalition..., the Huns... invaded northern Italy, attacking Padua and Verona. (2017 YDT)",
          },
        ],
      },
      {
        label: "Virgül Kuralı",
        gist: "virgülden sonra 'to' OLMAZ",
        leaves: [
          { fact: "Boşluk VİRGÜLDEN hemen sonra geliyorsa 'to' ile kısaltma yapılmaz -- Ving/having V3 (aktif) veya V3/being V3 (pasif) kullanılır." },
        ],
      },
      {
        label: "Passive Voice / Superlative Kısaltması",
        gist: "to V1 (aktif) / to be V3 (pasif)",
        leaves: [
          { fact: "Passive Voice kısaltması: aktifse 'to V1', pasifse 'to be V3'; zaman farkı varsa 'to have V3' / 'to have been V3'." },
          { fact: "Superlative / sıra sayısı / 'the only' + isimden sonra da aynı kısaltma gelir: to V1 (aktif) / to be V3 (pasif)." },
        ],
      },
      {
        label: "Sık Yapılan Hata",
        gist: "cümle başı ≠ her zaman -ing",
        leaves: [
          { fact: "Cümle başındaki boşluk her zaman -ing DEĞİLDİR: bazen amaç bildiren 'To + V1' gerekir -- cümlenin 'neden/amaç' mı yoksa 'eşzamanlı eylem' mi anlattığına bak." },
        ],
      },
    ],
  },
];
