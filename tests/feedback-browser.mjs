import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { expectDisabled } from "./form-validity-browser.mjs";

export async function checkFeedback(page, calls) {
  const section = page.getByRole("region", { name: "Masukan untuk Jatahin" });
  const message = section.getByLabel("Masukanmu", { exact: true });
  const submit = section.getByRole("button", {
    name: "Kirim masukan",
    exact: true,
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: "artifacts/phase-1/feedback-form.png",
    fullPage: true,
  });
  await section.getByLabel("Jenis masukan").selectOption("issue");
  await message.fill("          ");
  await expectDisabled(submit, true);
  await message.fill("Sembilan!");
  await expectDisabled(submit, true);
  assert.equal(calls.attempts, 0);
  const draft = "Tolong tambahkan pengingat sebelum tanggal gajian.";
  await message.fill(draft);
  await submit.click();
  assert.equal(await message.isDisabled(), true);
  await section
    .getByRole("alert")
    .filter({ hasText: "Masukan belum terkirim" })
    .waitFor();
  assert.equal(await message.inputValue(), draft);
  assert.equal(calls.attempts, 1);
  assert.equal(calls.rows.length, 0);
  await submit.dblclick();
  await section
    .getByRole("status")
    .filter({ hasText: "Masukanmu sudah tersimpan" })
    .waitFor();
  assert.equal(calls.attempts, 2);
  assert.equal(calls.authRequests, 1);
  assert.equal(calls.rows.length, 1);
  assert.ok(Number.isFinite(Date.parse(calls.rows[0][0])));
  assert.deepEqual(calls.rows[0].slice(1), [
    "Lapor masalah",
    draft,
    "Pengguna Uji",
    "browser@example.invalid",
  ]);
  await section.getByRole("button", { name: "Kirim masukan lain" }).click();
  assert.equal(await message.inputValue(), "");
  assert.equal(
    await section.getByLabel("Jenis masukan").inputValue(),
    "feature",
  );
  await section.getByText("0/2.000 karakter", { exact: true }).waitFor();
  await expectDisabled(submit, true);
  const literal = '=HYPERLINK("https://example.invalid", "saran fitur")';
  await message.fill(literal);
  await submit.click();
  await section
    .getByRole("status")
    .filter({ hasText: "Masukanmu sudah tersimpan" })
    .waitFor();
  assert.equal(calls.rows.length, 2);
  assert.equal(calls.rows[1][1], "Saran fitur");
  assert.equal(calls.rows[1][2], literal);
  await page.screenshot({
    path: "artifacts/phase-1/feedback-success.png",
    fullPage: true,
  });
}

export async function checkFeedbackUnavailable(
  context,
  { databaseUrl, secret, port },
) {
  const origin = `http://127.0.0.1:${port}`;
  const server = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "--hostname",
      "127.0.0.1",
      "--port",
      String(port),
    ],
    {
      env: {
        ...process.env,
        DATABASE_URL: databaseUrl,
        AUTH_SECRET: secret,
        AUTH_URL: origin,
        SITE_URL: "",
        VAPID_PUBLIC_KEY: "",
        VAPID_PRIVATE_KEY: "",
        VAPID_SUBJECT: "",
        CRON_SECRET: "",
        AUTH_GOOGLE_ID: "browser-test-only",
        AUTH_GOOGLE_SECRET: "browser-test-only",
        GOOGLE_FEEDBACK_SPREADSHEET_ID: "",
        GOOGLE_FEEDBACK_SHEET_NAME: "",
        GOOGLE_SERVICE_ACCOUNT_EMAIL: "",
        GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY: "",
      },
      stdio: "ignore",
    },
  );
  let page;
  try {
    for (let attempt = 0; attempt < 50; attempt++) {
      try {
        if ((await fetch(`${origin}/masuk`)).ok) break;
      } catch {}
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    for (const path of ["/", "/cara-pakai", "/kebijakan-privasi"]) {
      const response = await fetch(`${origin}${path}`);
      assert.equal(response.status, 200);
      assert.match(await response.text(), /name="robots" content="noindex, follow"/);
    }
    assert.doesNotMatch(await (await fetch(`${origin}/sitemap.xml`)).text(), /<loc>/);
    assert.doesNotMatch(await (await fetch(`${origin}/robots.txt`)).text(), /Sitemap:/);
    page = await context.newPage();
    await page.goto(`${origin}/profil/pengingat`);
    const notifications = page.getByRole("region", { name: "Pengingat Kiki" });
    await notifications.getByText("Layanan notifikasi sedang disiapkan.").waitFor();
    assert.equal(await notifications.getByRole("switch").isDisabled(), true);
    await page.goto(`${origin}/profil/masukan`);
    const section = page.getByRole("region", { name: "Masukan untuk Jatahin" });
    await section
      .getByRole("status")
      .filter({ hasText: "Layanan masukan sedang disiapkan" })
      .waitFor();
    assert.equal(
      await section.getByLabel("Masukanmu", { exact: true }).isDisabled(),
      true,
    );
    assert.equal(
      await section
        .getByRole("button", { name: "Kirim masukan", exact: true })
        .isDisabled(),
      true,
    );
  } finally {
    if (page) await page.close();
    server.kill("SIGTERM");
  }
}
