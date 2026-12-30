import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { broadcastMessage, broadcastPages, pushFailureReason } from "../src/domain/broadcast";

test("halaman tujuan notifikasi sama dengan daftar yang diizinkan service worker", () => {
  const listed = /const pages = (\[[^\]]+\])/.exec(readFileSync("public/sw.js", "utf8"));
  assert.deepEqual(JSON.parse(listed![1]), broadcastPages.map(({ path }) => path));
});

test("setiap notifikasi admin memakai tag sendiri agar tidak menimpa yang lain", () => {
  const message = (id: string) => broadcastMessage({ id, title: "Kabar", body: "Isi", page: "/beranda", mood: "party" });
  assert.deepEqual(message("a"), { title: "Kabar", body: "Isi", url: "/beranda", tag: "jatahin-kabar-a", mood: "party" });
  assert.notEqual(message("a").tag, message("b").tag);
});

test("kegagalan percobaan menyebut penyebabnya", () => {
  assert.match(pushFailureReason([{ status: "expired" }, { status: "retry", statusCode: 403 }]), /kunci server.*403/);
  assert.match(pushFailureReason([{ status: "expired" }]), /tidak berlaku/);
  assert.match(pushFailureReason([{ status: "retry", statusCode: 503 }]), /bermasalah.*503/);
  assert.match(pushFailureReason([{ status: "retry", statusCode: null }]), /koneksi internet/);
});
