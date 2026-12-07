export type TopicId = "tenses" | "modals" | "modals-perfect" | "passive" | "gerund-infinitive" | "reductions";

export interface TopicNote {
  id: TopicId;
  title: string;
  bullets: string[];
}

/**
 * Short, exam-focused ("nokta atışı") grammar recaps, condensed from the
 * TENSES / MODALS / PASSIVE VOICE / GERUND & INFINITIVE / REDUCTIONS PDFs,
 * and cross-checked against "ÖSYM'nin Şifresi" — a question-by-question
 * analysis of the 117 real YDS/YÖKDİL questions in "SON 11 YILIN ÇIKMIŞ
 * TENSE - MODALS - PASSIVE - GERUND & INFINITIVE - REDUCTIONS SORULARI
 * (2015-2026)". Keyed by TopicId so the quiz runner can show only the 1-2
 * topics that are actually relevant to the question on screen (see
 * getQuestionTopics in grammarPatternHint.ts), not the whole grammar book.
 */
export const TOPIC_NOTES: Record<TopicId, TopicNote> = {
  tenses: {
    id: "tenses",
    title: "Tenses",
    bullets: [
      "Zaman bağlacı varsa (before, after, when, while, until, by the time, as soon as...): past↔past, present↔present/future eşleşir.",
      "Zaman bağlacının olduğu yan cümleye will/be going to/would/used to/Ving gelmez (while hariç); ana cümleye have/has V3 gelmez.",
      "Simple Past (V2): net bir geçmiş tarih veya 'olmuş-bitmiş-ölmüş' örtük geçmiş anlamı (published, killed, discovered...).",
      "Present Perfect (have/has V3): since, so far, yet, already, recently, for+süre, just, ever, before (cümle sonu) — 'now' anına temas eden süreç.",
      "Past Perfect (had V3): by the time / before / until / when + V2, had V3. 'By + geçmiş tarih, had V3' kalıbı sık sorulur (double past). Gerçek sınav örneği: 'By the time Alexander the Great passed away..., he had created the largest empire...' (2026 YDT).",
      "Tarihsel/arkeolojik anlatımda salt bir dönem adı (BCE, 'in the 20th century', 'by 7000 BCE') tek başına Past Perfect gerektirmez — yan cümlecik/zaman bağlacı yoksa çoğunlukla düz Simple Past kullanılır (bkz. '...the tools and skills of Stone Age people advanced sufficiently...', 2024 YDT).",
      "Simple Present (V1): bilimsel/genelgeçer bilgiler, date back/go back/originate gibi fiiller, çoğul özne genelgeçer anlam taşır.",
      "Present Continuous: now/currently/these days, geçici bir trend, ya da gradually/increasingly ile değişim anlatırken.",
      "'Özne ___ that' yapısında boşluğa V1 / have V3 / V2 gelir (Ving ve modal gelmez).",
      "Şıklarda 'had V3 - V2' kombinasyonu görürsen doğru cevap olma ihtimali yüksektir.",
      "used to (durum VE tekrarlanan eylem) ile would (SADECE tekrarlanan eylem) arasındaki fark: be/have/know/like gibi durum fiilleriyle 'would' KULLANILMAZ, sadece 'used to' olur. Cümlede tek seferlik, belirli bir olay anlatılıyorsa ikisi de yanlıştır — düz Simple Past gerekir (örn. '...Annie Kopchovsky who received financial sponsorship...', 2018 YDT).",
      "'It had been + süre + since + V2' kalıbı: 'It had been fourteen years since his last feature film... when David Lean returned to filmmaking' (2015 YDS İlkbahar) — since'li yan cümle Simple Past, ana cümle (ana olay) da genelde Simple Past'tir çünkü odak geçmişteki o dönüş anındadır.",
    ],
  },
  modals: {
    id: "modals",
    title: "Modals (Şimdiki Zaman)",
    bullets: [
      "modal + V1: yetenek (can/could), olasılık (may/might/could), tavsiye (should/ought to), izin (may/can/could) gibi şimdiki zaman anlamları verir.",
      "modal + be + Ving: konuşma anında süren bir eylem hakkında yorum (must be studying = çalışıyor olmalı).",
      "modal + be + V3: edilgen şimdiki modal (can be solved, should be followed, must be reduced). Gerçek sınav örneği: 'it can be lessened with biochemical or lifestyle changes...' (2025 Mart YDS).",
      "Hangi modal seçileceği çoğunlukla anlama bağlıdır (must=kesinlik, may/might=olasılık, should=tavsiye) — yapı (V1/be Ving/be V3) şıkları elemede daha güvenilirdir.",
      "'so that', 'in order to', 'for X to succeed' gibi amaç ifadeleriyle aynı cümlede genelde zorunluluk/yeterlilik modali (must, have to, can) geçer: 'they must improve their telecommunications infrastructure...' (2025 Temmuz YDS).",
    ],
  },
  "modals-perfect": {
    id: "modals-perfect",
    title: "Perfect Modals (Geçmişe Yönelik Modal)",
    bullets: [
      "Bir modalı GEÇMİŞ anlamda kullanmak için modalin arkasına 'have V3' eklenir: modal + have V3.",
      "should/ought to have V3 = yapmalıydın (ama yapmadın); shouldn't have V3 = yapmamalıydın (ama yaptın).",
      "may/might/could have V3 = yapmış olabilir (geçmiş ihtimal); could have V3 = yapabilirdi ama yapmadı (fırsat kaçırma).",
      "can't/couldn't have V3 = yapmış olamaz (imkansız); must have V3 = yapmış olmalı (güçlü olumlu çıkarım); mustn't have V3 = yapmamış olmalı.",
      "needn't have V3 = yapmana gerek yoktu (ama yaptın); would have V3 = yapmış olurdu / yapacaktı ama olmadı.",
      "Pasif hali: modal + have been + V3 (should have been finished = bitirilmiş olmalıydı).",
      "Kanıt/kesinlik seviyesine göre seçim: cümlede 'which implies/suggests that...', 'there is no evidence...' gibi İHTİMAL sinyali varsa may/might/could have V3; 'evidence shows/indicates that...', 'research reveals that...' gibi KANIT sinyali varsa must have V3. Örnek: '...which implies that this area may have been a kingdom..., but there is no evidence to support this...' (2025 YDT) — kanıt yok vurgusu 'may have been'i seçtirir.",
      "'but/however/yet' bağlaçları genelde cümle içinde İKİ farklı kesinlik derecesi kurar: bir tarafta güçlü/kanıtlı modal (must/has), diğer tarafta zayıf/belirsiz modal (may/might/could).",
    ],
  },
  passive: {
    id: "passive",
    title: "Passive Voice",
    bullets: [
      "Fiil nesne alıyorsa (geçişli, transitive) pasif yapılabilir; nesne almıyorsa (geçişsiz: sleep, run, shine...) pasif OLAMAZ.",
      "Pasif her zaman 'be + V3' kalıbındadır (bazen 'get + V3'); cümlenin zamanı pasifte de korunur: was V3, has been V3, will be V3, had been V3...",
      "Boşluktan hemen sonra bir NESNE varsa → aktif; nesne yoksa, özellikle hemen ardından bir PREPOSITION (by, to, in...) geliyorsa → pasif ihtimali çok yüksektir.",
      "Pratik test: özneye 'sen bunu yapabilir misin, bu senin yeteneğin mi?' diye sor — cevap hayırsa (özne eylemi yapan değil, eyleme maruz kalan ise) pasif gerekir (%90 isabet).",
      "'It ___ that' kalıbı (it is believed/thought/known/argued that...) yüksek ihtimalle pasiftir.",
      "Modal + pasif: modal + be V3 (şimdiki), modal + have been V3 (geçmişe yönelik pasif modal). Örnek: '...any asbestos-bearing material... should be replaced by a different material...' (2026 YÖKDİL Fen).",
      "Raporlama pasifi + mastar: 'is said/thought/believed/known/supposed to' + V1 (eşzamanlı) veya 'to have (been) V3' (önce biten eylem). Örnek: '...Homo sapiens is thought to have arrived in Europe...' (2020 Eylül YDS) — Avrupa'ya gelme, 'is thought' anından ÖNCE bittiği için perfect infinitive (to have arrived) seçilir.",
      "Causative-benzeri pasif: 'make it possible to V1' / 'enable sb to be V3' kalıplarında asıl eylem pasif olabilir: '...enables new products to be developed more rapidly...' (2016 YDS Sonbahar).",
    ],
  },
  "gerund-infinitive": {
    id: "gerund-infinitive",
    title: "Gerund & Infinitive",
    bullets: [
      "Gerund (Ving) şu durumlardan sonra gelir: belirli fiiller (enjoy, avoid, consider, admit, finish, risk, practise, facilitate...), iyelik eki (my/his/Fatih's + Ving), PREPOSITION hemen sonrası (in, on, at, for, by, about, without, despite...), bazı bağlaçlar (before/after/while/when/because/due to — 'in order to/so as to' hariç), kalıplaşmış ifadeler (it's no use/worth, can't help, have difficulty, busy, spend time, go+hobi), 'to' ile biten kalıplar (look forward to, be/get used to, object to).",
      "Infinitive (to V1) şu durumlardan sonra gelir: belirli fiiller (decide, agree, manage, enable, expect, hesitate...), TÜM sıfatlar (important, eager, likely, essential...), PASSIVE yapılar (is known/believed/thought to V1), superlative/sıra sayıları (the first/best/only... to V1), soru kelimeleri (what/how/where to V1), amaç bildirme (to, in order to, so as to, in an effort to), fiil+isim+to V1 (told/asked/advised someone to V1 — causative have/make/let hariç), for+isim+to V1.",
      "Zaman/edilgenlik varyantları: having V3 (aktif ulaç) / having been V3 (pasif+geçmiş ulaç) / being V3 (pasif ulaç); to have V3 (mastarın geçmişi) / to have been V3 (pasif mastarın geçmişi) / to be V3 (pasif mastar) / to be Ving (sürerlilik mastarı).",
      "stop/mean/regret/try + Ving ile + to V1 anlamı değiştirir (örn. stop Ving = yapmayı bırakmak, stop to V1 = -mek için durmak).",
      "Cümle başında amaç bildiren 'To + V1 ..., özne + fiil' kalıbı çok sık çıkar: 'To achieve the optimum growth from a seed, it must be planted at a specific depth...' (2025 Mart YDS).",
      "'consider/enjoy/avoid + Ving' karşıtı 'have the chance/want/decide + to V1' aynı cümlede yan yana sorulabilir: '...the chance to taste exotic foods..., others do not even consider tasting foods beyond their usual repertoire.' (2021 Ekim YDS).",
    ],
  },
  reductions: {
    id: "reductions",
    title: "Reductions",
    bullets: [
      "Bir fiili 'fiil olmaktan' çıkarmanın 3 yolu: İSİMLEŞTİRME (gerund/infinitive), SIFATLAŞTIRMA (adjective clause kısaltması), ZARFLAŞTIRMA (bağlaç kısaltması).",
      "Adjective Clause Kısaltması: boşluk bir İSİMDEN hemen sonra geliyorsa — aktifse Ving, pasifse V3 (who/which/that atılır).",
      "Bağlaç Kısaltması: boşluk cümle BAŞINDA ya da bir bağlaçtan hemen sonra — iki cümlenin öznesi AYNI olmalı; aktif Ving/having V3, pasif V3/being V3/having been V3.",
      "Zaman bağlaçları (after/before/when) ATILMAZ, ama while atılabilir; zıtlık bağlaçları (although/though) ATILMAZ; sebep bağlaçları (because/since/as) ATILIR.",
      "Boşluk VİRGÜLDEN sonra geliyorsa 'to' ile kısaltma OLMAZ — Ving/having V3 kullanılır (-erek, -arak anlamı verir).",
      "Passive Voice Kısaltması: aktifse 'to V1', pasifse 'to be V3'; zaman farkı varsa 'to have V3' / 'to have been V3'.",
      "Superlative / sıra sayısı / 'the only' + isimden sonra da aynı kısaltma gelir: to V1 (aktif) / to be V3 (pasif).",
      "Having been + V3 (pasif + önce biten eylem) çok karıştırılır: 'Having been defeated by a Roman-Goth coalition..., the Huns... invaded northern Italy, attacking Padua and Verona.' (2017 YDT) — önce yenilmişler (pasif, önceki olay → Having been defeated), sonra saldırmışlar (aktif, eşzamanlı → attacking).",
      "Cümle başındaki boşluk HER ZAMAN -ing değildir: bazen amaç bildiren 'To + V1' gerekir. Hangisi olduğunu özne-eylem ilişkisine (yapıyor/yapılıyor) değil, cümlenin 'neden/amaç' mı yoksa 'eşzamanlı eylem' mi anlattığına bakarak ayırt et.",
      "Bağlaç korunarak yapılan kısaltmada (after/while/since + Ving) bağlaç kelimesi ATILMAZ, sadece özne + be düşer: 'After emerging victorious from World War I, structural problems... plunged Great Britain into an economic crisis...' (2018 YDS Sonbahar).",
    ],
  },
};
