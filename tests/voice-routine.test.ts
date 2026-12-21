import assert from "node:assert/strict";
import { test } from "node:test";
import { parseVoiceRoutine } from "../src/features/expenses/voice-parser";

const SEN = "1", SEL = "2", RAB = "4", KAM = "8", JUM = "16", SAB = "32", MIN = "64";
const accept = (sentence: string) => {
  const result = parseVoiceRoutine(sentence);
  assert.equal(result.ok, true, `${sentence}: ${result.ok ? "" : result.message}`);
  return result as Extract<typeof result, { ok: true }>;
};
const reject = (sentence: string) => {
  const result = parseVoiceRoutine(sentence);
  assert.equal(result.ok, false, sentence);
  return result as Extract<typeof result, { ok: false }>;
};

test("kalimat dengan nama, anggaran, dan hari diterima", () => {
  assert.deepEqual(accept("Sarapan 15 ribu setiap Senin sampai Jumat"), {
    ok: true, name: "Sarapan", plannedAmount: 15_000, days: [SEN, SEL, RAB, KAM, JUM],
  });
  assert.deepEqual(accept("bensin anggarannya 20rb hari senin rabu dan jumat"), {
    ok: true, name: "Bensin", plannedAmount: 20_000, days: [SEN, RAB, JUM],
  });
});

test("ungkapan hari yang umum dikenali", () => {
  assert.deepEqual(accept("makan siang 25 ribu setiap hari").days, [SEN, SEL, RAB, KAM, JUM, SAB, MIN]);
  assert.deepEqual(accept("parkir 5 ribu hari kerja").days, [SEN, SEL, RAB, KAM, JUM]);
  assert.deepEqual(accept("jajan 30 ribu akhir pekan").days, [SAB, MIN]);
  assert.deepEqual(accept("kopi 10 ribu tiap hari kecuali minggu").days, [SEN, SEL, RAB, KAM, JUM, SAB]);
  assert.deepEqual(accept("ngopi 18 ribu setiap hari sabtu").days, [SAB]);
  assert.deepEqual(accept("ojek 12 ribu jumat sampai senin").days, [SEN, JUM, SAB, MIN]);
  assert.equal(accept("transport dua puluh ribu per hari senin sampai jumat").plannedAmount, 20_000);
});

test("kalimat tanpa salah satu kriteria ditolak", () => {
  assert.deepEqual(reject("sarapan 15 ribu").missing, ["hari"]);
  assert.deepEqual(reject("sarapan setiap hari").missing, ["anggaran"]);
  assert.deepEqual(reject("15 ribu senin sampai jumat").missing, ["nama"]);
  assert.deepEqual(reject("kopi 10 ribu dan roti 5 ribu setiap hari").missing, ["anggaran"]);
});

test("tanggal tiap bulan dikenali tanpa tergabung ke nominal", () => {
  assert.deepEqual(accept("Listrik 300 ribu setiap tanggal 15"), {
    ok: true, name: "Listrik", plannedAmount: 300_000, days: [], monthDays: ["15"],
  });
  assert.deepEqual(accept("internet 350rb tiap bulan tanggal 1 dan 15").monthDays, ["1", "15"]);
  assert.equal(accept("internet 350rb tiap bulan tanggal 1 dan 15").name, "Internet");
  assert.deepEqual(accept("cicilan 1,5 juta tgl 5, 20").monthDays, ["5", "20"]);
  assert.equal(accept("tanggal 15 listrik 300 ribu").plannedAmount, 300_000);
  assert.deepEqual(reject("listrik 300 ribu tanggal 15 setiap senin").missing, ["hari"]);
  assert.deepEqual(reject("listrik tanggal 15").missing, ["anggaran"]);
});
