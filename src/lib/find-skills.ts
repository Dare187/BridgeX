/**
 * Finds skills in a person's own story. The rule: no skill without a quote. Every result carries a sentence copied
 * from the story, and the person decides whether to keep it. This is plain word matching, not AI, and the site says so.
 */
export const areas = [
  { id: "work", label: "Paid or casual work" },
  { id: "business", label: "My own business or side hustle" },
  { id: "study", label: "School or a course" },
  { id: "community", label: "Church, mosque, a club or volunteering" },
  { id: "home", label: "Helping family or friends" },
  { id: "hobby", label: "Something I do for fun" },
] as const;

const rules: Array<[skill: string, words: RegExp]> = [
  ["Selling", /\b(s[eo]ld|sell(ing|s)?|sales|customers? (buy|bought))\b/i],
  ["Customer service", /\b(customers?|clients?|complaints?|front desk|reception)\b/i],
  ["Handling money", /\b(cash|change|pos|payments?|mobile money|collect(ed|ing)? money|treasurer|account(s|ing)? book)\b/i],
  ["Keeping records", /\b(records?|register|inventory|stock (list|count|taking)|attendance|data entry|spreadsheets?|excel)\b/i],
  ["Teaching and tutoring", /\b(t[ea]ach(ing|es)?|taught|tutor(ed|ing|s)?|lessons? (to|for)|explain(ed|ing)?|coach(ed|ing)?|mentor(ed|ing)?)\b/i],
  ["Organising events", /\b(organi[sz](e|ed|ing)|plan(ned|ning)?|coordinat(e|ed|ing))\b[^.!?]*\b(events?|part(y|ies)|weddings?|programmes?|conference|summit|meetings?|outreach|competition)\b/i],
  ["Leading a team", /\b(led|lead(ing)?|president|captain|head (boy|girl)|prefect|supervis(e|ed|ing)|manag(e|ed|ing) (a |the |my )?(team|group|people|staff)|coordinator)\b/i],
  ["Public speaking", /\b(speech(es)?|public speaking|debat(e|ed|es|ing)|present(ed|ing) (to|at|my)|mc|master of ceremon(y|ies)|preach(ed|ing)?|host(ed|ing)?)\b/i],
  ["Writing", /\b(wr[io]te|writing|written|articles?|blog|poems?|poetry|scripts?|newsletter|stories)\b/i],
  ["Editing and proofreading", /\b(edit(ed|ing)? (?!videos?|photos?|pictures?)|proofread(ing)?)\b/i],
  ["Translating and languages", /\b(translat(e|ed|ing|ion)|interpret(ed|ing|er)|sign language|braille)\b/i],
  ["Typing and documents", /\b(typ(e|ed|ing|ist)|microsoft word|google docs|photocop(y|ies|ying)|business cent(re|er)|cyber ?caf[eé])\b/i],
  ["Social media", /\b(instagram|tiktok|facebook|whatsapp (status|group|business|channel)|social media|followers|content creat(or|ion|ing))\b/i],
  ["Graphic design", /\b(fl[iy]ers?|logos?|canva|photoshop|coreldraw|graphic design)\b/i],
  ["Photography and video", /\b(photo(s|graphy|graphs?|graphed)?|camera|film(ed|ing)|video(s|graphy)?|capcut)\b/i],
  ["Audio and radio", /\b(podcasts?|radio|audio|sound (engineer|desk|system)|record(ed|ing) (songs?|voice|music))\b/i],
  ["Music", /\b(sing(er|ing|s)?|sang|choir|piano|keyboardist|guitar|drum(s|mer|ming)?|saxophone|trumpet)\b/i],
  ["Cooking and baking", /\b(cook(ed|ing|s)?|bak(e|ed|ing|es)|cakes?|cater(ed|ing|er)?|small chops|pastr(y|ies))\b/i],
  ["Tailoring", /\b(sew(ed|ing|n|s)?|tailor(ing)?|fashion design(er|ing)?|dressmaking|crochet(ed|ing)?|knit(ted|ting)?)\b/i],
  ["Hair and beauty", /\b(braid(ed|ing|s)?|hair(dressing|styling|dresser| styles?)?|barb(er|ing)|make-?up|nails|wigs?)\b/i],
  ["Making crafts", /\b(beads?|beadwork|jewel(le)?ry|soap|candles?|weav(e|ing)|wove|craft(s|ed)?|leather)\b/i],
  ["Repairing devices", /\b(repair(ed|ing|s)?|fix(ed|ing|es)?)\b[^.!?]*\b(phones?|laptops?|computers?|radios?|screens?|generators?|tvs?)\b/i],
  ["Building websites and code", /\b(html|css|javascript|python|websites?|cod(e|ed|ing)|program(med|ming)|wordpress|github)\b/i],
  ["Research", /\b(research(ed|ing)?|surveys?|interview(ed|ing)|questionnaires?|final[- ]year project)\b/i],
  ["Caring for people", /\b(car(e|ed|ing) for|look(ed|ing)? after|babysit(ting)?|first aid|patients?|nurs(e|ed|ing)|counsell?(ed|ing|or))\b/i],
  ["Farming", /\b(farm(ed|ing|er|s)?|poultry|crops?|fish pond|livestock|garden(ing)?)\b/i],
  ["Raising funds", /\b(rais(e|ed|ing)|donations?|sponsors?(hip)?)\b[^.!?]*\b(money|funds?|naira|₦|donations?|sponsors?(hip)?)\b|\bfund-?rais(ed|ing|er)\b/i],
];

/** Wishes, plans and things someone can't do yet are not skills. */
const notDone = /\b(can'?t|cannot|don'?t|didn'?t|never|haven'?t|want(ed)? to|hope to|would (like|love) to|wish|plan(ning)? to|going to|will|need to learn|not (good|able))\b/i;

export type Found = { name: string; quote: string };

export function findSkills(story: string): Found[] {
  const sentences = story
    .replace(/[‘’]/g, "'")
    .split(/(?<=[.!?])\s+|\n+/)
    .flatMap((s) => (notDone.test(s) ? s.split(/,?\s+but\s+/i) : [s]))
    .map((s) => s.trim())
    .filter((s) => s.length > 3 && !notDone.test(s));
  const found: Found[] = [];
  for (const [name, words] of rules) {
    const quote = sentences.find((s) => words.test(s));
    if (quote) found.push({ name, quote: quote.length > 240 ? `${quote.slice(0, 239).trimEnd()}…` : quote });
  }
  return found;
}
