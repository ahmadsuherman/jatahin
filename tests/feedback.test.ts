import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { test, type TestContext } from "node:test";
import { JWT } from "google-auth-library";
import { feedbackSchema } from "../src/features/feedback/schema";
import {
  feedbackEnvSchema,
  feedbackIsConfigured,
} from "../src/lib/feedback-env";
import { InputError } from "../src/lib/action-result";
import { appendFeedback } from "../src/server/integrations/google-sheets";

const { privateKey } = generateKeyPairSync("rsa", {
  modulusLength: 2048,
  privateKeyEncoding: { type: "pkcs8", format: "pem" },
  publicKeyEncoding: { type: "spki", format: "pem" },
});
const environment = {
  GOOGLE_FEEDBACK_SPREADSHEET_ID: "feedback_test_sheet",
  GOOGLE_FEEDBACK_SHEET_NAME: "Masukan Kiki's",
  GOOGLE_SERVICE_ACCOUNT_EMAIL: "feedback@test-project.iam.gserviceaccount.com",
  GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY: privateKey,
};
function configure(t: TestContext) {
  const previous = Object.keys(environment).map(
    (key) => [key, process.env[key]] as const,
  );
  Object.assign(process.env, environment);
  t.after(() => {
    for (const [key, value] of previous) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });
}
const user = { name: "Nama dari sesi", email: "session@example.invalid" };
const data = {
  category: "feature" as const,
  message: "Tambahkan ringkasan pengeluaran mingguan.",
};

test("kategori dan pesan divalidasi, whitespace dibersihkan, identitas kiriman tidak dipercaya", () => {
  assert.equal(
    feedbackSchema.parse({ ...data, message: `  ${data.message}  ` }).message,
    data.message,
  );
  for (const category of ["feature", "issue", "other"])
    assert.equal(feedbackSchema.safeParse({ ...data, category }).success, true);
  for (const value of [
    { ...data, message: "         " },
    { ...data, message: "x".repeat(2001) },
    { ...data, category: "unknown" },
    { ...data, email: "spoof@example.invalid" },
  ])
    assert.equal(feedbackSchema.safeParse(value).success, false);
});

test("konfigurasi menerima PEM dengan escaped newline dan menolak key atau tujuan yang tidak valid", () => {
  const config = feedbackEnvSchema.parse({
    ...environment,
    GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY: privateKey.replaceAll("\n", "\\n"),
    GOOGLE_FEEDBACK_SHEET_NAME: "",
  });
  assert.equal(config.privateKey, privateKey);
  assert.equal(config.sheetName, "Feedback");
  for (const value of [
    {},
    { ...environment, GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY: "invalid" },
    {
      ...environment,
      GOOGLE_FEEDBACK_SPREADSHEET_ID:
        "https://docs.google.com/spreadsheets/d/test",
    },
    { ...environment, GOOGLE_FEEDBACK_SHEET_NAME: "Tab!A:E" },
  ])
    assert.equal(feedbackEnvSchema.safeParse(value).success, false);
});

test("baris dikirim secara literal dengan RAW, range tab benar, dan identitas sesi", async (t) => {
  configure(t);
  t.mock.method(JWT.prototype, "getAccessToken", async () => ({
    token: "test-access-token",
  }));
  const request = t.mock.method(globalThis, "fetch", async () =>
    Response.json({
      spreadsheetId: environment.GOOGLE_FEEDBACK_SPREADSHEET_ID,
      updates: { updatedRows: 1 },
    }),
  );
  const message = '=HYPERLINK("https://example.invalid", "Saran fitur")';
  await appendFeedback({ ...data, message }, user);
  assert.equal(request.mock.callCount(), 1);
  const [input, init] = request.mock.calls[0].arguments;
  const url = new URL(String(input));
  assert.equal(url.searchParams.get("valueInputOption"), "RAW");
  assert.equal(url.searchParams.get("insertDataOption"), "INSERT_ROWS");
  assert.equal(
    decodeURIComponent(url.pathname),
    "/v4/spreadsheets/feedback_test_sheet/values/'Masukan Kiki''s'!A:E:append",
  );
  assert.equal(init?.method, "POST");
  assert.equal(init?.cache, "no-store");
  assert.ok(init?.signal);
  const payload: unknown = JSON.parse(String(init?.body));
  assert.ok(payload && typeof payload === "object" && "values" in payload);
  const rows = payload.values;
  assert.ok(Array.isArray(rows) && Array.isArray(rows[0]));
  assert.ok(!Number.isNaN(Date.parse(String(rows[0][0]))));
  assert.deepEqual(rows[0].slice(1), [
    "Saran fitur",
    message,
    user.name,
    user.email,
  ]);
});

test("konfigurasi yang belum lengkap tidak memulai autentikasi atau pengiriman", async (t) => {
  configure(t);
  delete process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;
  const auth = t.mock.method(JWT.prototype, "getAccessToken", async () => ({
    token: "test-access-token",
  }));
  const request = t.mock.method(globalThis, "fetch", async () =>
    Response.json({}),
  );
  assert.equal(feedbackIsConfigured(), false);
  await assert.rejects(appendFeedback(data, user), InputError);
  assert.equal(auth.mock.callCount(), 0);
  assert.equal(request.mock.callCount(), 0);
});

test("respons gagal, konfirmasi kosong, dan timeout tidak dilaporkan sukses atau diulang otomatis", async (t) => {
  configure(t);
  t.mock.method(JWT.prototype, "getAccessToken", async () => ({
    token: "test-access-token",
  }));
  const log = t.mock.method(console, "error", () => {});
  const responses = [
    Response.json({ error: { message: "secret-response" } }, { status: 403 }),
    Response.json({
      spreadsheetId: environment.GOOGLE_FEEDBACK_SPREADSHEET_ID,
      updates: { updatedRows: 0 },
    }),
    Response.json({
      spreadsheetId: "wrong-sheet",
      updates: { updatedRows: 1 },
    }),
  ];
  const request = t.mock.method(
    globalThis,
    "fetch",
    async () =>
      responses.shift() ??
      Promise.reject(new DOMException("timeout", "TimeoutError")),
  );
  for (let attempt = 0; attempt < 4; attempt++)
    await assert.rejects(appendFeedback(data, user), InputError);
  assert.equal(request.mock.callCount(), 4);
  assert.equal(
    JSON.stringify(log.mock.calls).includes("secret-response"),
    false,
  );
  assert.equal(
    JSON.stringify(log.mock.calls).includes("test-access-token"),
    false,
  );
});

test("kegagalan autentikasi tidak menulis baris dan tidak membocorkan pesan error Google", async (t) => {
  configure(t);
  t.mock.method(JWT.prototype, "getAccessToken", async () => {
    throw new Error(`private-secret-${privateKey}`);
  });
  const request = t.mock.method(globalThis, "fetch", async () =>
    Response.json({}),
  );
  const log = t.mock.method(console, "error", () => {});
  await assert.rejects(appendFeedback(data, user), InputError);
  assert.equal(request.mock.callCount(), 0);
  assert.equal(
    JSON.stringify(log.mock.calls).includes("private-secret"),
    false,
  );
});
