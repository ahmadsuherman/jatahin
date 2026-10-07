import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const approvedQrisHash = "49720dec7005ba9f53899ff8d19293c334358eab3952bfa5b03cf7ff25ed4aca";
const hash = (value) => createHash("sha256").update(value).digest("hex");

export async function checkSupport(page, { browser, origin, root }) {
  const artifacts = join(root, "artifacts/support");
  mkdirSync(artifacts, { recursive: true });
  const anonymous = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  const errors = [];
  anonymous.on("pageerror", (error) => errors.push(error.message));
  try {
    const response = await anonymous.goto(`${origin}/traktir-kopi`);
    assert.equal(response.status(), 200);
    await anonymous.getByRole("heading", { name: "Traktir kopi untuk Jatahin.", exact: true }).waitFor();
    assert.equal(await anonymous.getByRole("navigation", { name: "Navigasi utama" }).count(), 0);
    assert.equal(await anonymous.locator("header").first().getByRole("link", { name: "Traktir kopi untuk Jatahin", exact: true }).count(), 1);
    assert.equal(await anonymous.locator("header").first().getByRole("link", { name: "Masuk", exact: true }).getAttribute("href"), "/masuk");
    assert.match(await anonymous.title(), /Traktir kopi untuk Jatahin/);
    assert.equal(new URL(await anonymous.locator('link[rel="canonical"]').getAttribute("href")).pathname, "/traktir-kopi");
    await anonymous.getByText("PEMUDA FREELANCE, Digital", { exact: true }).waitFor();
    await anonymous.getByText("Nominal bebas", { exact: true }).waitFor();
    const image = anonymous.getByRole("img", { name: /QRIS dukungan Jatahin/ });
    await image.evaluate((element) => element.decode());
    const src = await image.getAttribute("src");
    assert.equal(src, "/images/support/qris-jatahin.jpeg");
    assert.equal(await image.evaluate((element) => element.naturalWidth), 1129);
    assert.equal(await image.evaluate((element) => element.naturalHeight), 1600);
    assert.equal(hash(readFileSync(join(root, "public/images/support/qris-jatahin.jpeg"))), approvedQrisHash);
    const original = await fetch(new URL(src, origin));
    assert.equal(original.status, 200);
    assert.match(original.headers.get("content-type"), /image\/jpeg/);
    assert.equal(hash(Buffer.from(await original.arrayBuffer())), approvedQrisHash);
    const [download] = await Promise.all([
      anonymous.waitForEvent("download"),
      anonymous.getByRole("link", { name: "Unduh gambar QRIS", exact: true }).click(),
    ]);
    assert.equal(download.suggestedFilename(), "QRIS-Jatahin.jpeg");
    const saved = join(artifacts, "downloaded-qris.jpeg");
    await download.saveAs(saved);
    assert.equal(hash(readFileSync(saved)), approvedQrisHash);
    const [popup] = await Promise.all([
      anonymous.waitForEvent("popup"),
      anonymous.getByRole("link", { name: "Buka ukuran asli", exact: true }).click(),
    ]);
    await popup.waitForLoadState();
    assert.equal(new URL(popup.url()).pathname, src);
    await popup.close();
    for (const width of [320, 390, 768, 1440]) {
      await anonymous.setViewportSize({ width, height: 900 });
      await anonymous.evaluate(() => document.fonts.ready);
      assert.equal(await anonymous.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `Overflow dukungan ${width}`);
      assert.equal(await anonymous.locator(".app-frame").evaluate((element) => element.getBoundingClientRect().width), Math.min(width, 420));
      if (width === 320 || width === 390) await image.screenshot({ path: join(artifacts, `qris-rendered-${width}.png`) });
    }
    await anonymous.setViewportSize({ width: 390, height: 844 });
    await anonymous.evaluate(() => window.scrollTo(0, 0));
    await anonymous.screenshot({ path: join(artifacts, "page-light.png"), fullPage: true });
    await anonymous.getByRole("button", { name: "Gunakan tema gelap" }).click();
    await anonymous.getByRole("button", { name: "Gunakan tema terang" }).waitFor();
    for (const label of ["Buka ukuran asli", "Masuk"]) {
      const link = anonymous.getByRole("link", { name: label, exact: true });
      await anonymous.waitForFunction((name) => {
        const element = [...document.querySelectorAll("a")].find((item) => item.textContent.trim() === name);
        return element && getComputedStyle(element).color === "rgb(237, 243, 236)";
      }, label);
      assert.equal(await link.evaluate((element) => getComputedStyle(element).color), "rgb(237, 243, 236)");
    }
    await anonymous.screenshot({ path: join(artifacts, "page-dark.png"), fullPage: true });
    assert.equal(await image.evaluate((element) => getComputedStyle(element).filter), "none");
    assert.equal(await anonymous.getByRole("link", { name: "Panduan memilih QRIS dari galeri di GoPay" }).getAttribute("href"), "https://gopay.co.id/blog/fitur-qris-upload-gopay");
    await anonymous.goto(`${origin}/`);
    const publicHeader = anonymous.locator("header").first();
    await publicHeader.getByRole("link", { name: "Traktir kopi untuk Jatahin", exact: true }).click();
    await anonymous.waitForURL(`${origin}/traktir-kopi`);
    await anonymous.getByRole("heading", { name: "Traktir kopi untuk Jatahin.", exact: true }).waitFor();
    await anonymous.goto(`${origin}/masuk`);
    await anonymous.locator("header").first().getByRole("link", { name: "Traktir kopi untuk Jatahin", exact: true }).click();
    await anonymous.waitForURL(`${origin}/traktir-kopi`);
    await anonymous.getByRole("heading", { name: "Traktir kopi untuk Jatahin.", exact: true }).waitFor();
    await anonymous.goto(`${origin}/`);
    const footerLink = anonymous.locator("footer").getByRole("link", { name: "Traktir kopi", exact: true });
    await footerLink.click();
    await anonymous.waitForURL(`${origin}/traktir-kopi`);
    await page.goto(`${origin}/beranda`);
    const headerLink = page.locator("header").first().getByRole("link", { name: "Traktir kopi untuk Jatahin", exact: true });
    await headerLink.waitFor();
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
      const box = await headerLink.boundingBox();
      assert.equal(box.width, 44);
      assert.equal(box.height, 44);
    }
    await headerLink.focus();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator("header").first().screenshot({ path: join(artifacts, "app-header.png") });
    await page.keyboard.press("Enter");
    await page.waitForURL(`${origin}/traktir-kopi`);
    await page.getByRole("heading", { name: "Traktir kopi untuk Jatahin.", exact: true }).waitFor();
    await page.getByRole("navigation", { name: "Navigasi utama" }).waitFor();
    assert.equal(await page.getByRole("link", { name: "Masuk", exact: true }).count(), 0);
    await page.getByRole("navigation", { name: "Navigasi utama" }).getByRole("link", { name: "Beranda", exact: true }).click();
    await page.waitForURL(`${origin}/beranda`);
    await page.getByRole("navigation", { name: "Navigasi utama" }).waitFor();
    await page.goto(`${origin}/profil`);
    const profileLink = page.locator('section[aria-label="Dukung Jatahin"]').getByRole("link", { name: "Traktir kopi untuk Jatahin", exact: true });
    await profileLink.click();
    await page.waitForURL(`${origin}/traktir-kopi`);
    await page.getByRole("heading", { name: "Traktir kopi untuk Jatahin.", exact: true }).waitFor();
    await page.getByRole("navigation", { name: "Navigasi utama" }).waitFor();
    await page.reload();
    await page.getByRole("navigation", { name: "Navigasi utama" }).waitFor();
    assert.equal(await page.getByRole("link", { name: "Masuk", exact: true }).count(), 0);
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: join(artifacts, "page-signed-in.png"), fullPage: true });
    assert.equal(await page.locator("input").count(), 0);
    assert.equal(await page.getByRole("button", { name: /konfirmasi pembayaran|sudah membayar/i }).count(), 0);
    await page.goto(`${origin}/`);
    const signedInHeader = page.locator("header").first();
    await signedInHeader.getByRole("link", { name: "Beranda", exact: true }).waitFor();
    assert.equal(await signedInHeader.getByRole("link", { name: "Masuk", exact: true }).count(), 0);
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    }
    await signedInHeader.getByRole("link", { name: "Traktir kopi untuk Jatahin", exact: true }).click();
    await page.waitForURL(`${origin}/traktir-kopi`);
    await page.getByRole("navigation", { name: "Navigasi utama" }).waitFor();
    assert.deepEqual(errors, []);
    const checks = { publicWithoutLogin: true, signedInKeepsAppShell: true, sessionSurvivesNavigationAndReload: true, publicAndLoginHeader: true, publicHeaderShowsBerandaWhenSignedIn: true, originalQrisUnchanged: true, unoptimizedImage: true, originalDownload: true, fullSizeLink: true, merchantName: true, flexibleAmount: true, mobileAndDesktop: true, lightAndDark: true, headerAndProfileAndFooter: true, keyboard: true, noPaymentConfirmationClaim: true, errors };
    writeFileSync(join(artifacts, "browser-verification.json"), `${JSON.stringify(checks, null, 2)}\n`);
    console.log(JSON.stringify({ support: checks }));
  } finally {
    await anonymous.close();
  }
}
