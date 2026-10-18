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
