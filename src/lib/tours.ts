import { tours, type Mood, type Setting, type Tour } from "@/lib/seed/tours";

/**
 * The tour assistant in miniature: understand a wish, filter a fixed list,
 * and suggest only from what is left.
 *
 * The real one uses a language model to understand. Here a word list does it,
 * so the demo is free, can't be abused, and always gives the same answer. The
 * part it demonstrates is the same: nothing outside the list can be suggested.
 */
export const TOURS_URL = "/api/playground/tours";
export const WISH_LIMIT = 200;
const LOW_BUDGET = 15_000;
const SHOWN = 3;

type Language = "en" | "fr" | "ar";
type Words = Partial<Record<Language, string>>;

type Criterion =
  | { kind: "place"; value: string; not?: boolean }
  | { kind: "setting"; value: Setting; not?: boolean }
  | { kind: "mood"; value: Mood; not?: boolean }
  /** Something asked for that no tour offers, such as another country. */
  | { kind: "missing"; value: string }
  | { kind: "days"; value: number }
  | { kind: "budget"; value: number };

export type Suggested = Pick<Tour, "id" | "name" | "place" | "days" | "price"> & {
  /** What it has of what was asked, and what it hasn't. */
  fits: string[];
  lacks: string[];
};
export type TourAnswer = {
  language: Language;
  reply: string;
  tours: Suggested[];
  understood: string[];
  /** Words that meant nothing to it, so that it can say so. */
  ignored: string[];
  /** Every tour there is, with the reason it was left out. */
  considered: { id: number; suggested: boolean; reason?: string }[];
};

/* ---------------------------------------------------------------- The words */

// Darija written in Latin letters sits with French, in Arabic letters with Arabic.
const PLACES: Record<string, Words> = {
  Tipaza: { en: "tipaza tipasa", ar: "تيبازة تيبازا" },
  Béjaïa: { en: "bejaia bgayet kabylia", fr: "bougie kabylie", ar: "بجاية" },
  Oran: { en: "oran", fr: "wahran", ar: "وهران" },
  Taghit: { en: "taghit", ar: "تاغيت" },
  Djanet: { en: "djanet tassili", ar: "جانت طاسيلي" },
  Djurdjura: { en: "djurdjura tikjda kabylia", fr: "kabylie", ar: "جرجرة تيكجدة" },
  Algiers: { en: "algiers casbah", fr: "alger dzayer", ar: "العاصمة القصبة" },
  Constantine: { en: "constantine", fr: "qsentina ksentina", ar: "قسنطينة" },
};

const SETTINGS: Record<Setting, Words> = {
  sea: {
    en: "sea seaside beach beaches coast coastal ocean swim swimming",
    fr: "mer plage plages cote littoral baignade nager bhar lbhar",
    ar: "بحر شاطئ شواطئ ساحل سباحة",
  },
  desert: { en: "desert sahara dune dunes sand oasis", fr: "sable sahra", ar: "صحراء صحرا كثبان رمال واحة" },
  mountains: {
    en: "mountain mountains hike hikes hiking trek trekking summit",
    fr: "montagne montagnes randonnee randonnees marche jbel jbal ljbal",
    ar: "جبل جبال مشي",
  },
  city: { en: "city cities town urban", fr: "ville villes mdina", ar: "مدينة مدن" },
};

const MOODS: Record<Mood, Words> = {
  calm: {
    en: "calm quiet peaceful relax relaxing relaxed slow rest unwind chill",
    fr: "tranquille repos reposer calme detente detendre raha",
    ar: "هادئ هادئة هدوء راحة استرخاء هادي",
  },
  adventure: { en: "adventure adventurous active", fr: "aventure sport", ar: "مغامرة مغامرات" },
  history: {
    en: "history historic historical ruin ruins roman culture cultural museum museums monuments",
    fr: "histoire historique ruines romaines romain patrimoine musee musees",
    ar: "تاريخ تاريخي تاريخية اثار ثقافة ثقافي ثقافية متحف",
  },
  food: { en: "food eat eating seafood taste cuisine restaurant restaurants", fr: "manger gastronomie bouffe makla", ar: "اكل طعام ماكلة مطاعم" },
  family: { en: "family kids kid children child", fr: "famille enfant enfants familia l3ayla 3ayla", ar: "عائلة عائلتي اطفال اولاد" },
};

// Clear requests that no tour here can answer, however they're phrased.
const NOT_OFFERED: Words = {
  en: "ski skiing snow diving safari cruise surf surfing skydiving",
  fr: "neige plongee croisiere",
  ar: "تزلج ثلج غوص",
};

const CHEAP: Words = { en: "cheap affordable budget inexpensive", fr: "economique abordable rkhis rkhissa", ar: "رخيص رخيصة اقتصادي اقتصادية" };
const EXPENSIVE: Words = { en: "expensive pricey", fr: "cher chere chers ghali ghalya", ar: "غالي غالية مكلف مكلفة" };
const NEGATIONS: Words = { en: "not no without nothing never avoid except", fr: "pas sans ni rien sauf eviter machi bla", ar: "لا بدون بلا ليس ليست مش ماشي" };
const EITHER: Words = { en: "or nor", fr: "ou ni wella", ar: "او ولا" };
const DAY: Words = { en: "day days", fr: "jour jours journee journees youm yamat", ar: "يوم ايام" };
const WEEK: Words = { en: "week weeks", fr: "semaine semaines", ar: "اسبوع اسابيع" };
const WEEKEND: Words = { en: "weekend weekends", ar: "ويكاند" };
const TWO_DAYS: Words = { ar: "يومين يومان" };
const COUNTS: Words[] = [
  { en: "a an one", fr: "un une", ar: "واحد" },
  { en: "two couple", fr: "deux zouj", ar: "زوج" },
  { en: "three", fr: "trois", ar: "ثلاثة ثلاث" },
  { en: "four", fr: "quatre", ar: "اربعة اربع" },
  { en: "five", fr: "cinq", ar: "خمسة خمس" },
  { en: "six", ar: "ستة ست" },
  { en: "seven", fr: "sept", ar: "سبعة سبع" },
];

/** What usually comes before a destination or an activity. */
const TOWARDS: Words = { en: "to in visit", fr: "à au aux en vers visiter", ar: "في إلى الى نحو" };

/** Common words that carry no wish of their own. */
const FILLER: Words = {
  en: `i im id we you your me my our us the a an and of for with by at on near from is are be it its that this there some something somewhere
    anywhere anything place places spot trip trips tour tours travel holiday holidays vacation getaway escape visit go going get want wanna would
    like love need looking look find see do have has spend take give show suggest recommend please can could too very really so much more
    most nice good great beautiful lovely best new around about under below less than max maximum up day out few people person friend friends wife
    husband partner parents algeria algerian da dzd dinar dinars hello hi hey thanks where what which how who just maybe but then to in long short all time dont`,
  fr: `je j on nous vous moi mon ma mes notre nos le la les l un une des de du d et a au aux en dans sur avec pour par pres chez qui que qu quoi ou est
    c ce cet cette ca il y quelque quelques chose part endroit endroits lieu lieux coin voyage voyages sejour sejours vacances sortie circuit visiter voir aller
    partir passer faire veux veut voudrais voudrait aimerais aime cherche chercher besoin trouver svp plait bonjour salut merci trop tres plus moins bien beau
    belle beaux belles bon bonne joli jolie max environ personne personnes ami amis amie femme mari parents algerie dinars fin petit petite s n ne t m vers
    decouvrir bghit nhab nrouh nrouho rani haba habin haja hadja blassa kayen wach chi fi f m3a ma mn men salam khoya`,
  ar: `انا نحن اريد نريد ابغي بغيت حاب حابة نحب احب ابحث عن من في الى على مع و يا هل ما ماذا هذا هذه التي الذي كان يكون مكان اماكن بلاصة
    رحلة رحلات سفر سفرة عطلة زيارة ازور زور اذهب نروح نروحو السفر جدا كثيرا جميل جميلة شيء حاجة كاين واش اقل اكثر حوالي قرب نحو لي لنا
    عند قصيرة طويلة الجزائر دج دينار سلام السلام عليكم مرحبا شكرا فضلك اصدقائي اصحابي زوجتي زوجي لمدة مدة نهاية قضاء خلال تكون`,
};

/** When, rather than where or what. Tours here run all year, so it's only reported as ignored. */
const WHEN = new Set(
  `summer winter spring autumn fall january february march april may june july august september october november december
  tomorrow today ete hiver printemps automne janvier fevrier mars avril mai juin juillet aout septembre octobre novembre decembre demain
  الصيف الشتاء الربيع الخريف غدا`.split(/\s+/).map((w) => normalize(w)),
);

/* ------------------------------------------------------------ Reading a wish */

/** One spelling per word: no capitals, accents or Arabic vowel marks. */
function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("ة", "ه")
    .replaceAll("ى", "ي")
    .replaceAll("ـ", "");
}

/** "والبحر" and "للبحر" are "بحر" with a small word attached to the front. */
function bare(word: string) {
  const rest = word.replace(/^[وف]?(?:[بك]?ال|لل|ل|ب)(?=\p{Script=Arabic}{3})/u, "");
  return rest === word ? [word] : [word, rest];
}

const LANGUAGES: Language[] = ["en", "fr", "ar"];
const lists = new Map<Words, Map<string, Language[]>>();

/** The languages in which one of these words is on the list. */
function languagesOf(list: Words, forms: string[]): Language[] {
  let index = lists.get(list);
  if (!index) {
    index = new Map();
    for (const language of LANGUAGES) {
      for (const word of list[language]?.split(/\s+/) ?? []) {
        for (const form of bare(normalize(word))) index.set(form, [...(index.get(form) ?? []), language]);
      }
    }
    lists.set(list, index);
  }
  return forms.flatMap((form) => index.get(form) ?? []);
}

function tokenize(wish: string) {
  const text = wish
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/(\d)[ .,\u00a0\u202f](?=\d{3}(?!\d))/g, "$1")
    .replace(/(\d)k\b/gi, "$1000")
    .replace(/(\d)(da|dzd|dinars?|days?|jours?)\b/gi, "$1 $2")
    .replace(/week[- ]end/gi, "weekend")
    .replace(/n['’]t\b/gi, " not")
    // In Darija "غير" alone means "only", so it can't be a negation by itself.
    .replace(/غير\s+(?:غالي|مكلف)[ةه]?/g, "رخيص");
  return text.match(/[\p{L}\p{M}\p{N}]+|[,.;:!?،؛؟]/gu) ?? [];
}

/** Turns a sentence into criteria. */
function understand(wish: string) {
  const criteria: Criterion[] = [];
  const ignored: string[] = [];
  const votes: Record<Language, number> = { en: 0, fr: 0, ar: 0 };
  const add = (c: Criterion) => {
    if (!criteria.some((o) => o.kind === c.kind && o.value === c.value)) criteria.push(c);
  };

  let negated = false; // The words since "not" were only filler.
  let lastNegated = false; // For "not the sea or the desert".
  let towards = false; // The words since "to" or "in" were only filler.
  let count: { value: number; text: string } | null = null;
  const dropCount = () => {
    if (count && /^\d/.test(count.text)) ignored.push(count.text);
    count = null;
  };

  for (const raw of tokenize(wish)) {
    if (!/[\p{L}\p{N}]/u.test(raw)) {
      dropCount();
      negated = lastNegated = towards = false;
      continue;
    }
    const word = normalize(raw);
    const forms = bare(word);
    const is = (list: Words) => {
      const found = languagesOf(list, forms);
      for (const language of new Set(found)) votes[language] += 1;
      return found.length > 0;
    };

    if (/^\d+$/.test(word)) {
      dropCount();
      const value = Number(word);
      if (value >= 1000) add({ kind: "budget", value });
      else count = { value, text: raw };
      continue;
    }
    if (is(TWO_DAYS) || is(WEEKEND)) {
      add({ kind: "days", value: 2 });
      count = null;
      continue;
    }
    if (count && is(DAY)) {
      add({ kind: "days", value: count.value });
      count = null;
      continue;
    }
    if (is(WEEK)) {
      add({ kind: "days", value: 7 * (count?.value ?? 1) });
      count = null;
      continue;
    }
    // Accents matter here: "à" leads somewhere, the English "a" counts one.
    const leads = TOWARDS_WORDS.has(raw.toLowerCase());
    const number = leads ? -1 : COUNTS.findIndex((list) => languagesOf(list, [word]).length > 0);
    if (number >= 0) {
      dropCount();
      count = { value: number + 1, text: raw };
      is(COUNTS[number]!);
      continue;
    }
    dropCount();

    if (is(EITHER) && lastNegated) {
      negated = true;
      continue;
    }
    if (is(NEGATIONS)) {
      negated = true;
      continue;
    }

    const found: Criterion[] = [
      ...Object.entries(PLACES).filter(([, list]) => is(list)).map(([value]) => ({ kind: "place" as const, value })),
      ...(Object.keys(SETTINGS) as Setting[]).filter((s) => is(SETTINGS[s])).map((value) => ({ kind: "setting" as const, value })),
      ...(Object.keys(MOODS) as Mood[]).filter((m) => is(MOODS[m])).map((value) => ({ kind: "mood" as const, value })),
    ];
    if (found.length) {
      for (const c of found) add(negated ? ({ ...c, not: true } as Criterion) : c);
      lastNegated = negated;
      negated = towards = false;
      continue;
    }
    if (is(NOT_OFFERED)) {
      if (!negated) add({ kind: "missing", value: raw });
      lastNegated = negated;
      negated = towards = false;
      continue;
    }
    if ((is(CHEAP) && !negated) || (is(EXPENSIVE) && negated)) {
      add({ kind: "budget", value: LOW_BUDGET });
      negated = towards = false;
      continue;
    }

    if (is(FILLER) || leads) {
      towards ||= leads;
      continue;
    }
    if (word.length < 3) continue;

    // "to Japan": a destination the list doesn't have. Anything else unknown is
    // only reported, because it may not matter.
    if (towards && !negated && !WHEN.has(word)) add({ kind: "missing", value: raw });
    else ignored.push(raw);
    negated = towards = false;
  }
  dropCount();

  // An amount says more than "cheap" does.
  const exact = criteria.some((c) => c.kind === "budget" && c.value !== LOW_BUDGET);
  const kept = criteria.filter((c) => !(exact && c.kind === "budget" && c.value === LOW_BUDGET));

  const language = LANGUAGES.reduce((best, l) => (votes[l] > votes[best] ? l : best));
  return { criteria: kept, ignored: [...new Set(ignored)], language: /\p{Script=Arabic}/u.test(wish) ? ("ar" as const) : language };
}

const TOWARDS_WORDS = new Set(Object.values(TOWARDS).flatMap((words) => words.split(" ")));

/* ----------------------------------------------------------------- Answering */

const SETTING_TEXT: Record<Setting, string> = { sea: "by the sea", desert: "in the desert", mountains: "in the mountains", city: "in a city" };
const MOOD_TEXT: Record<Mood, string> = { calm: "calm", adventure: "adventure", history: "history", food: "food", family: "family trips" };
const dinars = (n: number) => `${n.toLocaleString("en-US")} DA`;
const days = (n: number) => `${n} day${n === 1 ? "" : "s"}`;

function describe(c: Criterion) {
  if (c.kind === "missing") return `“${c.value}”`;
  if (c.kind === "days") return `${days(c.value)} at most`;
  if (c.kind === "budget") return `up to ${dinars(c.value)}`;
  const text = c.kind === "place" ? `in ${c.value}` : c.kind === "setting" ? SETTING_TEXT[c.value] : MOOD_TEXT[c.value];
  return c.not ? `not ${text}` : text;
}

function has(tour: Tour, c: Criterion) {
  if (c.kind === "place") return tour.place === c.value;
  if (c.kind === "setting") return tour.settings.includes(c.value);
  if (c.kind === "mood") return tour.moods.includes(c.value);
  if (c.kind === "days") return tour.days <= c.value;
  if (c.kind === "budget") return tour.price <= c.value;
  return false;
}

/** Why a tour doesn't fit, or null if it does. */
function objection(tour: Tour, criteria: Criterion[]): string | null {
  const wanted = (kind: Criterion["kind"]) => criteria.filter((c) => c.kind === kind && !("not" in c && c.not));
  const missing = wanted("missing")[0];
  if (missing) return `Doesn't include “${missing.value}”`;
  const unwanted = criteria.find((c) => "not" in c && c.not && has(tour, c));
  if (unwanted) return `You asked for ${describe(unwanted)}`;
  for (const kind of ["place", "setting"] as const) {
    const options = wanted(kind);
    if (options.length && !options.some((c) => has(tour, c))) return `Not ${options.map(describe).join(" or ")}`;
  }
  if (!wanted("days").every((c) => has(tour, c))) return `Too long: ${days(tour.days)}`;
  if (!wanted("budget").every((c) => has(tour, c))) return `Over budget: ${dinars(tour.price)}`;
  const moods = wanted("mood");
  if (moods.length && !moods.some((c) => has(tour, c))) return `Not known for: ${moods.map(describe).join(", ")}`;
  return null;
}

const REPLIES: Record<Language, { one: string; several: string; none: string; unclear: string }> = {
  en: {
    one: "One trip on my list fits what you described.",
    several: "These trips on my list fit, best match first.",
    none: "No trip on my list fits that, and I won't invent one.",
    unclear: "I didn't recognise a place, a mood, a length or a budget in that, so I won't guess.",
  },
  fr: {
    one: "Un voyage de ma liste correspond à votre demande.",
    several: "Ces voyages de ma liste correspondent, le plus proche en premier.",
    none: "Aucun voyage de ma liste ne correspond, et je ne vais pas en inventer un.",
    unclear: "Je n'ai reconnu ni lieu, ni ambiance, ni durée, ni budget, alors je préfère ne pas deviner.",
  },
  ar: {
    one: "وجدت في قائمتي رحلة واحدة تناسب طلبك.",
    several: "هذه رحلات من قائمتي تناسب طلبك، والأقرب إليه أولاً.",
    none: "لا توجد في قائمتي رحلة تناسب طلبك، ولن أخترع واحدة.",
    unclear: "لم أتعرف على مكان أو أجواء أو مدة أو ميزانية في طلبك، لذلك لن أخمّن.",
  },
};

export function answerWish(input: unknown): { status: 200; answer: TourAnswer } | { status: 422; error: string } {
  const wish = typeof input === "string" ? input.trim() : "";
  if (!wish) return { status: 422, error: "Describe the trip you'd like first." };
  if (wish.length > WISH_LIMIT) return { status: 422, error: `Keep it under ${WISH_LIMIT} characters.` };

  const { criteria, ignored, language } = understand(wish);
  const reply = REPLIES[language];
  if (!criteria.length) {
    return {
      status: 200,
      answer: { language, reply: reply.unclear, tours: [], understood: [], ignored, considered: tours.map(({ id }) => ({ id, suggested: false })) },
    };
  }

  const matches = (tour: Tour) => criteria.filter((c) => !("not" in c && c.not) && has(tour, c));
  const checked = tours.map((tour) => ({ tour, reason: objection(tour, criteria) }));
  const best = checked
    .filter((c) => c.reason === null)
    .map((c) => c.tour)
    .sort((a, b) => matches(b).length - matches(a).length || a.price - b.price)
    .slice(0, SHOWN);

  return {
    status: 200,
    answer: {
      language,
      reply: best.length === 0 ? reply.none : best.length === 1 ? reply.one : reply.several,
      tours: best.map((tour) => ({
        id: tour.id,
        name: tour.name,
        place: tour.place,
        days: tour.days,
        price: tour.price,
        fits: matches(tour).map(describe),
        lacks: criteria.filter((c) => c.kind === "mood" && !c.not && !has(tour, c)).map(describe),
      })),
      understood: criteria.map(describe),
      ignored,
      considered: checked.map(({ tour, reason }) => {
        const suggested = best.includes(tour);
        return suggested ? { id: tour.id, suggested } : { id: tour.id, suggested, reason: reason ?? "Fits, but others fit better" };
      }),
    },
  };
}
