// Parser kalimat suara berbahasa Indonesia. Sengaja ketat: kalimat hanya
// diterima jika menyebut untuk apa, kapan, dan berapa pengeluarannya.
export type VoiceCriterion = "apa" | "kapan" | "berapa";
export type VoiceParseResult =
  | { ok: true; name: string; amount: number; spentOn: string }
  | { ok: false; missing: VoiceCriterion[]; message: string };

const DAY_MS = 86_400_000;
const DIGIT_WORDS: Record<string, number> = {
  nol: 0, satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6,
  tujuh: 7, delapan: 8, sembilan: 9, sepuluh: 10, sebelas: 11, setengah: 0.5,
};
const SCALE_WORDS = new Set(["belas", "puluh", "ratus", "seratus"]);
const THOUSAND_WORDS = new Set(["ribu", "rb", "k", "seribu"]);
const MILLION_WORDS = new Set(["juta", "jt", "sejuta"]);
const WEEKDAYS: Record<string, number> = {
  minggu: 0, senin: 1, selasa: 2, rabu: 3, kamis: 4, jumat: 5, sabtu: 6,
};
const MONTHS: Record<string, number> = {
  januari: 1, jan: 1, februari: 2, feb: 2, maret: 3, mar: 3, april: 4, apr: 4,
  mei: 5, juni: 6, jun: 6, juli: 7, jul: 7, agustus: 8, agu: 8, agt: 8,
  september: 9, sep: 9, sept: 9, oktober: 10, okt: 10, november: 11, nov: 11,
  desember: 12, des: 12,
};
const TODAY_WORDS = new Set(["tadi", "barusan", "sekarang"]);
const DAY_PARTS = new Set(["pagi", "siang", "sore", "malam", "subuh"]);
const FILLER = new Set([
  "saya", "aku", "gue", "gw", "tolong", "catat", "catatkan", "pengeluaran",
  "dong", "ya", "sih", "nih", "deh", "sebesar", "seharga", "senilai", "harga",
  "harganya", "habis", "abis", "keluar", "total", "totalnya", "rp", "rupiah",
  "uang", "duit", "hari", "ini", "yang", "lalu", "kemarin", "tanggal", "tgl",
  "jam", "pukul",
]);
const EDGE_WORDS = new Set([
  "beli", "membeli", "bayar", "membayar", "untuk", "buat", "di", "pada", "ke",
  "dan", "terus", "lalu", "itu", "dengan", "pakai", "sama", "kena", "seharga",
]);

type Token = { word: string; used: boolean };

function addDays(day: string, delta: number): string {
  return new Date(Date.parse(`${day}T00:00:00.000Z`) + delta * DAY_MS)
    .toISOString()
    .slice(0, 10);
}

function validDay(year: number, month: number, date: number): string | null {
  const value = `${year}-${String(month).padStart(2, "0")}-${String(date).padStart(2, "0")}`;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
    ? value
    : null;
}

function tokenize(transcript: string): Token[] {
  return transcript
    .toLowerCase()
    .replace(/jum'?at/g, "jumat")
    .replace(/kemaren/g, "kemarin")
    // "rp25.000" -> "rp 25.000", "25rb" -> "25 rb", "1,5jt" -> "1,5 jt"
    .replace(/rp\.?\s*(?=\d)/g, "rp ")
    .replace(/(\d)(rb|ribu|k|jt|juta)\b/g, "$1 $2")
    .replace(/[^\p{L}\d.,\s]/gu, " ")
    .split(/\s+/)
    .map((word) => word.replace(/^[.,]+|[.,]+$/g, ""))
    .filter(Boolean)
    .map((word) => ({ word, used: false }));
}

function numericValue(word: string): number | null {
  if (/^\d{1,3}(\.\d{3})+$/.test(word)) return Number(word.replaceAll(".", ""));
  if (/^\d+([.,]\d+)?$/.test(word)) return Number(word.replace(",", "."));
  return null;
}

function isNumberWord(word: string): boolean {
  return (
    numericValue(word) !== null ||
    word in DIGIT_WORDS ||
    SCALE_WORDS.has(word) ||
    THOUSAND_WORDS.has(word) ||
    MILLION_WORDS.has(word)
  );
}

// Membaca angka dari token ke-start, mis. "2 juta 500 ribu" atau
// "dua puluh lima ribu". Mengembalikan nilai dan token terakhir yang dipakai.
function readNumber(tokens: Token[], start: number) {
  let total = 0,
    group = 0,
    digit = 0,
    end = start,
    multiplied = false;
  for (let index = start; index < tokens.length; index++) {
    if (tokens[index].used) break;
    const word = tokens[index].word;
    const numeric = numericValue(word);
    if (numeric !== null) digit += numeric;
    else if (word in DIGIT_WORDS) digit += DIGIT_WORDS[word];
    else if (word === "seratus") group += 100;
    else if (word === "belas" || word === "puluh" || word === "ratus") {
      group += word === "belas" ? digit + 10 : digit * (word === "puluh" ? 10 : 100);
      digit = 0;
    }
    else if (THOUSAND_WORDS.has(word) || MILLION_WORDS.has(word)) {
      const base = word === "seribu" || word === "sejuta" ? 1 : group + digit;
      if (base === 0) break;
      total += base * (THOUSAND_WORDS.has(word) ? 1_000 : 1_000_000);
      group = digit = 0;
      multiplied = true;
    } else break;
    end = index;
  }
  return { value: Math.round(total + group + digit), end, multiplied };
}

function findAmount(tokens: Token[]): number | "ambiguous" | null {
  const candidates: { value: number; from: number; to: number }[] = [];
  for (let index = 0; index < tokens.length; index++) {
    if (tokens[index].used || !isNumberWord(tokens[index].word)) continue;
    const { value, end, multiplied } = readNumber(tokens, index);
    const before = tokens[index - 1]?.word;
    const after = tokens[end + 1]?.word;
    const currency = before === "rp" || after === "rupiah" || after === "perak";
    if (value > 0 && (multiplied || currency || value >= 100))
      candidates.push({ value, from: index, to: end });
    index = end;
  }
  const distinct = new Set(candidates.map((candidate) => candidate.value));
  if (distinct.size > 1) return "ambiguous";
  if (!candidates.length) return null;
  for (const candidate of candidates) {
    for (let index = candidate.from; index <= candidate.to; index++)
      tokens[index].used = true;
    const after = tokens[candidate.to + 1];
    if (after?.word === "rupiah" || after?.word === "perak") after.used = true;
  }
  return candidates[0].value;
}

function mark(tokens: Token[], ...indexes: number[]) {
  for (const index of indexes) if (tokens[index]) tokens[index].used = true;
}

function findDate(tokens: Token[], today: string): string | null {
  const words = tokens.map((token) => token.word);
  const [year, month] = today.split("-").map(Number);
  for (let index = 0; index < words.length; index++) {
    const word = words[index],
      next = words[index + 1];
    // "tanggal 12", "tgl 12 oktober", "12 oktober"
    const dateToken = word === "tanggal" || word === "tgl" ? index + 1 : index;
    const day = /^\d{1,2}$/.test(words[dateToken] ?? "")
      ? Number(words[dateToken])
      : null;
    const monthWord = words[dateToken + 1];
    if (day !== null && (dateToken !== index || (monthWord ?? "") in MONTHS)) {
      const spokenMonth = MONTHS[monthWord ?? ""];
      let candidate = validDay(year, spokenMonth ?? month, day);
      if (candidate && candidate > today)
        candidate = spokenMonth
          ? validDay(year - 1, spokenMonth, day)
          : validDay(month === 1 ? year - 1 : year, month === 1 ? 12 : month - 1, day);
      if (!candidate) continue;
      const yearToken = spokenMonth && /^20\d{2}$/.test(words[dateToken + 2] ?? "") ? dateToken + 2 : -1;
      if (yearToken > 0) {
        candidate = validDay(Number(words[yearToken]), spokenMonth, day);
        if (!candidate || candidate > today) continue;
      }
      mark(tokens, index, dateToken, ...(spokenMonth ? [dateToken + 1] : []), yearToken);
      return candidate;
    }
    if (word === "kemarin") {
      const beforeYesterday = next === "lusa";
      mark(tokens, index, ...(beforeYesterday ? [index + 1] : []));
      return addDays(today, beforeYesterday ? -2 : -1);
    }
    if (word === "hari" && next === "ini") {
      mark(tokens, index, index + 1);
      return today;
    }
    if (DAY_PARTS.has(word) && next === "ini") {
      mark(tokens, index, index + 1);
      return today;
    }
    if (TODAY_WORDS.has(word)) {
      mark(tokens, index, ...(DAY_PARTS.has(next ?? "") ? [index + 1] : []));
      return today;
    }
    // "3 hari lalu", "tiga hari yang lalu"
    if (word === "hari" && index > 0) {
      const lalu = words[index + 1] === "lalu" ? index + 1 : words[index + 1] === "yang" && words[index + 2] === "lalu" ? index + 2 : -1;
      const count = numericValue(words[index - 1]) ?? DIGIT_WORDS[words[index - 1]];
      if (lalu > 0 && Number.isInteger(count) && count > 0 && count <= 60) {
        for (let used = index - 1; used <= lalu; used++) mark(tokens, used);
        return addDays(today, -count);
      }
    }
    // "senin", "hari sabtu", "jumat kemarin"; "minggu lalu" terlalu kabur.
    if (word in WEEKDAYS && !(word === "minggu" && (next === "lalu" || next === "ini" || next === "depan"))) {
      const weekday = new Date(`${today}T00:00:00.000Z`).getUTCDay();
      const past = next === "kemarin" || next === "lalu";
      const back = (weekday - WEEKDAYS[word] + 7) % 7 || (past ? 7 : 0);
      mark(tokens, index, ...(words[index - 1] === "hari" ? [index - 1] : []), ...(next === "kemarin" || next === "lalu" ? [index + 1] : []));
      return addDays(today, -back);
    }
  }
  return null;
}

function findName(tokens: Token[], extraFiller?: Set<string>): string | null {
  const words = tokens
    .filter((token) => !token.used && !FILLER.has(token.word) && !extraFiller?.has(token.word) && numericValue(token.word) === null)
    .map((token) => token.word);
  while (words.length && EDGE_WORDS.has(words[0])) words.shift();
  while (words.length && EDGE_WORDS.has(words[words.length - 1])) words.pop();
  const name = words.join(" ").slice(0, 100).trim();
  if ((name.match(/\p{L}/gu) ?? []).length < 3) return null;
  return name.charAt(0).toUpperCase() + name.slice(1);
}

const LABELS: Record<VoiceCriterion, string> = {
  apa: "untuk apa",
  kapan: "kapan",
  berapa: "berapa nominalnya",
};

export function parseVoiceExpense(transcript: string, today: string): VoiceParseResult {
  const tokens = tokenize(transcript);
  const spentOn = findDate(tokens, today);
  const amount = findAmount(tokens);
  if (amount === "ambiguous")
    return {
      ok: false,
      missing: ["berapa"],
      message: "Ada lebih dari satu nominal. Sebutkan satu nominal saja, misalnya \"kopi 25 ribu hari ini\".",
    };
  const name = findName(tokens);
  const missing: VoiceCriterion[] = [];
  if (!name) missing.push("apa");
  if (!spentOn) missing.push("kapan");
  if (!amount) missing.push("berapa");
  if (missing.length || !name || !spentOn || !amount)
    return {
      ok: false,
      missing,
      message: `Belum lengkap: sebutkan ${missing.map((item) => LABELS[item]).join(", ")}. Contoh: "Makan siang 35 ribu hari ini".`,
    };
  return { ok: true, name, amount, spentOn };
}

// Pengeluaran rutin: nama, anggaran, dan hari-hari atau tanggal terjadinya.
export type RoutineCriterion = "nama" | "anggaran" | "hari";
export type RoutineParseResult =
  | { ok: true; name: string; plannedAmount: number; days: string[]; monthDays?: string[] }
  | { ok: false; missing: RoutineCriterion[]; message: string };

// Urutan bit mengikuti form: Senin = 1, Selasa = 2, ... Minggu = 64.
const ROUTINE_DAYS = ["senin", "selasa", "rabu", "kamis", "jumat", "sabtu", "minggu"];
const RANGE_WORDS = new Set(["sampai", "hingga", "sd", "ke", "sampe"]);
const ROUTINE_FILLER = new Set([
  "setiap", "tiap", "anggaran", "anggarannya", "budget", "jatah", "jatahnya",
  "per", "perhari", "sehari", "rutin", "dari", "kecuali", "sampai", "hingga",
  "bulan", "bulanan", "sebulan", "perbulan",
]);
const ROUTINE_LABELS: Record<RoutineCriterion, string> = {
  nama: "nama pengeluaran",
  anggaran: "anggarannya",
  hari: "hari atau tanggal pengeluarannya",
};

// "tanggal 15", "tiap tgl 1 dan 15", "setiap tanggal 5, 20". Dibaca sebelum
// nominal agar angka tanggal tidak tergabung ke anggaran.
function findRoutineMonthDays(tokens: Token[]): number[] {
  const days = new Set<number>();
  for (let index = 0; index < tokens.length; index++) {
    const word = tokens[index].word;
    if (word !== "tanggal" && word !== "tgl") continue;
    let cursor = index + 1;
    const used = [index];
    while (cursor < tokens.length) {
      const value = /^\d{1,2}$/.test(tokens[cursor].word) ? Number(tokens[cursor].word) : NaN;
      if (!(value >= 1 && value <= 31)) break;
      days.add(value);
      used.push(cursor);
      const next = tokens[cursor + 1]?.word;
      const after = tokens[cursor + 2]?.word ?? "";
      if ((next === "dan" || next === "sama") && /^\d{1,2}$/.test(after)) {
        used.push(cursor + 1);
        cursor += 2;
      } else cursor += 1;
    }
    if (used.length > 1) mark(tokens, ...used);
  }
  return [...days].sort((a, b) => a - b);
}

function findRoutineDays(tokens: Token[]): number[] {
  const words = tokens.map((token) => token.word);
  const include = new Set<number>(),
    exclude = new Set<number>();
  let excluding = false;
  const add = (...days: number[]) =>
    days.forEach((day) => (excluding ? exclude : include).add(day));
  for (let index = 0; index < words.length; index++) {
    const word = words[index],
      next = words[index + 1];
    if (word === "kecuali") {
      excluding = true;
      mark(tokens, index);
    } else if (word === "akhir" && (next === "pekan" || next === "minggu")) {
      add(5, 6);
      mark(tokens, index, index + 1);
      index++;
    } else if (word === "weekend") {
      add(5, 6);
      mark(tokens, index);
    } else if (word === "weekday" || (word === "hari" && next === "kerja")) {
      add(0, 1, 2, 3, 4);
      mark(tokens, index, ...(word === "hari" ? [index + 1] : []));
      if (word === "hari") index++;
    } else if ((word === "setiap" || word === "tiap") && next === "hari" && words[index + 2] !== "kerja" && !ROUTINE_DAYS.includes(words[index + 2] ?? "")) {
      add(0, 1, 2, 3, 4, 5, 6);
      mark(tokens, index, index + 1);
      index++;
    } else if (word === "seminggu" && next === "penuh") {
      add(0, 1, 2, 3, 4, 5, 6);
      mark(tokens, index, index + 1);
      index++;
    } else if (ROUTINE_DAYS.includes(word)) {
      const from = ROUTINE_DAYS.indexOf(word);
      const to = RANGE_WORDS.has(next ?? "") ? ROUTINE_DAYS.indexOf(words[index + 2] ?? "") : -1;
      if (to >= 0) {
        for (let day = from; ; day = (day + 1) % 7) {
          add(day);
          if (day === to) break;
        }
        mark(tokens, index, index + 1, index + 2);
        index += 2;
      } else {
        add(from);
        mark(tokens, index);
      }
      if (words[index - (to >= 0 ? 3 : 1)] === "hari") mark(tokens, index - (to >= 0 ? 3 : 1));
    }
  }
  if (!include.size && exclude.size) [0, 1, 2, 3, 4, 5, 6].forEach((day) => include.add(day));
  return [...include].filter((day) => !exclude.has(day)).sort((a, b) => a - b);
}

export function parseVoiceRoutine(transcript: string): RoutineParseResult {
  const tokens = tokenize(transcript);
  const monthDays = findRoutineMonthDays(tokens);
  const days = findRoutineDays(tokens);
  if (monthDays.length && days.length)
    return {
      ok: false,
      missing: ["hari"],
      message: "Pilih salah satu: hari dalam seminggu atau tanggal tiap bulan. Contoh: \"Listrik 300 ribu setiap tanggal 15\".",
    };
  const amount = findAmount(tokens);
  if (amount === "ambiguous")
    return {
      ok: false,
      missing: ["anggaran"],
      message: "Ada lebih dari satu nominal. Sebutkan satu anggaran saja.",
    };
  const name = findName(tokens, ROUTINE_FILLER);
  const missing: RoutineCriterion[] = [];
  if (!name) missing.push("nama");
  if (!amount) missing.push("anggaran");
  if (!days.length && !monthDays.length) missing.push("hari");
  if (missing.length || !name || !amount)
    return {
      ok: false,
      missing,
      message: `Belum lengkap: sebutkan ${missing.map((item) => ROUTINE_LABELS[item]).join(", ")}. Contoh: "Sarapan 15 ribu setiap Senin sampai Jumat" atau "Listrik 300 ribu setiap tanggal 15".`,
    };
  if (monthDays.length)
    return { ok: true, name, plannedAmount: amount, days: [], monthDays: monthDays.map(String) };
  return { ok: true, name, plannedAmount: amount, days: days.map((day) => String(1 << day)) };
}
