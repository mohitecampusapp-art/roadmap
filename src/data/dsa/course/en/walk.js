// English overlay ke liye: module ke wo saare strings jo Hinglish hain, ek fixed order me.
// Dump tool aur runtime dono yahi walker use karte hain, isliye positional arrays align rehte hain.
const HI = /\b(hai|hain|nahi|karo|kyun|kyunki|isliye|bahut|sakta|sakte|samjho|matlab|agar|phir|pehle|jab|tab|wala|wale|liye|hota|hoti|hote|karke|kiya|dekho|chahiye|lekin|magar|aur|bhi|kaise|kitna|kitne|sabse|yaad|dhyan|abhi|sirf|yahi|wahi|jaisa|jaise|rakhna|rakho|banta|banti|dena|lena|milta|milti|jata|jaati|jaate|raha|rahi|rahe|karna|karte|karta|karti|chalta|chalti|padho|likho|batao|batata|batati|kuch|koi|woh|yeh|iska|uska|isme|usme|toh|tumhe|tum|hum|hamare|apna|apni|apne|mera|meri|humein|dusra|dusri|doosra|pura|poora|saare|sabhi|sab|har|bas|zyada|kam|naya|nayi|purana|purani|chhota|chhoti|bada|badi|seedha|seedhi|ulta|ulti|baar|wapas|sahi|galat|jawab|sawal|kaam|tareeka|tarah|rakh|rakhte|nikalna|nikalo|banao|banana|dalna|dalo|chalao|dikhta|dikhata|dikhao|lagta|lagega|lagta|hoga|hogi|honge|milega|milegi|aayega|aayegi|jayega|jayegi|ghatta|badhta|badhti|bachta|bachti|lagta|chahta|chahte|kehte|kehta|kehlata|bolte|samajh|samajhna|samjha|suno|dhyaan|isse|jisme|jiska|jinke|uske|iske|inke|unke|apne|pakki|nateeja|galtiyan|galti|fayda|farak|kya|kab|kahan|kaun|kaunsa|kyu|ghalat|shuruat|khatam|hamesha|kabhi|thoda|thodi|ajeeb|aasan|asaan|mushkil|dikhega|dikhta|badalna|badalta|badlav|chhodo|chhod|jodo|joda|milaya|milana|soch|socho|wapis|iske baad|baaki|baki|dobara|alag|ekdum|bilkul|pakdo|pakdi|dhundho|dhoondo|pucho|poochna|bolo|bolna)\b/i;
export const isHi = (s) => typeof s === 'string' && HI.test(s.replace(/^(\$ |~ |% |=> )/, ''));
const lineTx = (l) => (typeof l === 'string' && isHi(l) ? l : null);

// visit(value) -> new value (ya same). Har translatable slot par ek baar, fixed order me.
export function walk(m, visit) {
  const out = { ...m };
  const v = (s) => visit(s);
  if (isHi(m.title)) out.title = v(m.title);
  if (isHi(m.blurb)) out.blurb = v(m.blurb);
  out.lessons = m.lessons.map((l) => {
    const n = { ...l };
    if (isHi(l.title)) n.title = v(l.title);
    n.lines = l.lines.map((x) => (lineTx(x) != null ? v(x) : x));
    n.quiz = (l.quiz || []).map((row) => row.map((x) => (isHi(x) ? v(x) : x)));
    return n;
  });
  return out;
}
