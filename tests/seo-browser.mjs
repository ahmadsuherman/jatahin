import assert from "node:assert/strict";
import * as fs from "node:fs";

export async function checkPublicSeo(page, { origin, checkMobileLayout }) {
  fs.mkdirSync("artifacts/seo", { recursive: true });
  const routes = [
    ["/", /Jatahin\./, "halaman-utama"],
    ["/cara-pakai", "Cara pakai Jatahin", "cara-pakai"],
    ["/kebijakan-privasi", "Kebijakan Privasi Jatahin", "kebijakan-privasi"],
    ["/changelog", "Pembaruan Jatahin", "changelog"],
  ];
  for (const [path, heading, image] of routes) {
    for (const userAgent of ["Mozilla/5.0", "Googlebot/2.1 (+http://www.google.com/bot.html)"]) {
      const response = await fetch(`${origin}${path}`, {
        headers: { "User-Agent": userAgent },
        redirect: "manual",
      });
      assert.equal(response.status, 200, path);
      assert.equal(response.headers.get("location"), null);
      assert.doesNotMatch(response.headers.get("x-robots-tag") ?? "", /noindex/i);
      const html = await response.text();
      assert.match(html, /name="robots" content="index, follow"/);
      assert.match(html, /<h1[^>]*>/);
    }
    await page.goto(`${origin}${path}`);
    await page.getByRole("heading", { level: 1, name: heading }).waitFor();
    const canonical = new URL(path, "https://jatahin.example").href;
    assert.equal(new URL(await page.locator('link[rel="canonical"]').getAttribute("href")).href, canonical);
    assert.equal(new URL(await page.locator('meta[property="og:url"]').getAttribute("content")).href, canonical);
    assert.equal(await page.locator('meta[property="og:site_name"]').getAttribute("content"), "Jatahin");
    assert.match(await page.title(), /Jatahin/);
    assert.ok((await page.locator('meta[name="description"]').getAttribute("content")).length > 50);
    assert.equal(await page.getByRole("navigation", { name: "Navigasi utama" }).count(), 0);
    await checkMobileLayout(page);
    if (path === "/") {
      const scripts = page.locator('script[type="application/ld+json"]');
      assert.equal(await scripts.count(), 1);
      assert.deepEqual(JSON.parse(await scripts.textContent()), {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "Jatahin",
        url: "https://jatahin.example/",
        inLanguage: "id-ID",
      });
    }
    if (path === "/cara-pakai") {
      await page.locator("summary").filter({ hasText: "Apa bedanya tanggal gajian" }).click();
      await page.getByText(/Mengubah preferensi gajian tidak mengubah cycle/).waitFor();
    }
    if (path === "/kebijakan-privasi") {
      await page.getByRole("link", { name: "Buka formulir masukan di Profil" }).waitFor();
      assert.match(await page.locator("article").innerText(), /Google Spreadsheet/);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.screenshot({ path: `artifacts/seo/${image}-light.png`, fullPage: true });
    await page.getByRole("button", { name: "Gunakan tema gelap" }).click();
    assert.equal(await page.evaluate(() => document.documentElement.classList.contains("dark")), true);
    await page.screenshot({ path: `artifacts/seo/${image}-dark.png`, fullPage: true });
    await page.getByRole("button", { name: "Gunakan tema terang" }).click();
  }
  const legacy = await fetch(`${origin}/tentang`, { redirect: "manual" });
  assert.equal(legacy.status, 308);
  assert.equal(legacy.headers.get("location"), "/");
  const dashboard = await fetch(`${origin}/beranda`, { redirect: "manual" });
  assert.equal(dashboard.status, 307);
  assert.equal(dashboard.headers.get("location"), "/masuk");
  await page.goto(`${origin}/beranda`);
  assert.equal(new URL(page.url()).pathname, "/masuk");
  assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex/);
  await page.getByRole("link", { name: "Baca Kebijakan Privasi", exact: true }).click();
  await page.getByRole("heading", { name: "Kebijakan Privasi Jatahin" }).waitFor();
  await page.goto(`${origin}/`);
}
