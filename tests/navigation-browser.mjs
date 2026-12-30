import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";

const tabs = [
  ["Beranda", "/beranda"], ["Hari Ini", "/hari-ini"], ["Tambah", "/tambah"],
  ["Riwayat", "/riwayat"], ["Pengaturan", "/profil"],
];

export async function checkLiquidNavigation(page, { origin }) {
  mkdirSync("artifacts/navigation", { recursive: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(`${origin}/beranda`);
  const nav = page.getByRole("navigation", { name: "Navigasi utama" });
  assert.equal(await nav.getByRole("link").count(), 5);
  for (const [name, path] of tabs) {
    await nav.getByRole("link", { name, exact: true }).click();
    await page.waitForURL(`${origin}${path}`);
    await nav.locator(`a[href="${path}"][aria-current="page"]`).waitFor();
    assert.equal(await nav.locator('a[aria-current="page"]').count(), 1);
    assert.equal(await nav.locator(".liquid-tab-glass").count(), 1);
  }
  await page.goto(`${origin}/profil/template`);
  await nav.locator('a[href="/profil"][aria-current="page"]').waitFor();
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await page.evaluate(() => document.fonts.ready);
    for (const [name] of tabs) {
      const box = await nav.getByRole("link", { name, exact: true }).boundingBox();
      assert.ok(box.width >= 44 && box.height >= 44);
      assert.ok(box.x >= 0 && box.x + box.width <= width);
      assert.ok(box.y + box.height <= 844);
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    const dock = await nav.locator(".liquid-dock").boundingBox();
    assert.ok(dock.width <= Math.min(width, 420) - 24);
    assert.ok(dock.y + dock.height <= 832);
  }
  await nav.getByRole("link", { name: "Beranda", exact: true }).focus();
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute("href")), "/hari-ini");
  assert.equal(await nav.getByRole("link", { name: "Hari Ini", exact: true }).evaluate((element) => getComputedStyle(element).outlineWidth), "2px");
  await page.keyboard.press("Enter");
  await page.waitForURL(`${origin}/hari-ini`);
  await nav.locator('a[href="/hari-ini"][aria-current="page"]').waitFor();
  await nav.getByRole("link", { name: "Tambah", exact: true }).focus();
  await page.keyboard.press("ArrowUp");
  const menu = page.getByRole("list", { name: "Menu cepat" });
  assert.equal(await menu.getByRole("link").count(), 3);
  await page.keyboard.press("Escape");
  await menu.waitFor({ state: "detached" });
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute("href")), "/tambah");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${origin}/beranda`);
  const isDark = () => page.evaluate(() => document.documentElement.classList.contains("dark"));
  if (await isDark()) await page.getByRole("button", { name: "Gunakan tema terang" }).click();
  await page.screenshot({ path: "artifacts/navigation/liquid-glass-light.png" });
  await nav.locator(".liquid-dock").screenshot({ path: "artifacts/navigation/dock-light.png" });
  const lightBackground = await nav.locator(".liquid-dock").evaluate((element) => getComputedStyle(element).backgroundColor);
  await page.getByRole("button", { name: "Gunakan tema gelap" }).click();
  assert.equal(await isDark(), true);
  const darkBackground = await nav.locator(".liquid-dock").evaluate((element) => getComputedStyle(element).backgroundColor);
  assert.notEqual(lightBackground, darkBackground);
  await page.screenshot({ path: "artifacts/navigation/liquid-glass-dark.png" });
  await nav.locator(".liquid-dock").screenshot({ path: "artifacts/navigation/dock-dark.png" });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await nav.getByRole("link", { name: "Riwayat", exact: true }).click();
  await page.waitForURL(`${origin}/riwayat`);
  await nav.locator('a[href="/riwayat"][aria-current="page"]').waitFor();
  await page.waitForFunction(() => {
    const indicator = document.querySelector("nav .dock-indicator");
    return indicator && getComputedStyle(indicator).transitionDuration.split(", ").every((value) => parseFloat(value) < 0.001);
  });
  assert.equal(await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches), true);
  await nav.getByRole("link", { name: "Tambah", exact: true }).click();
  await page.waitForURL(`${origin}/tambah`);
  await nav.locator('a[href="/tambah"][aria-current="page"]').waitFor();
  await page.getByRole("button", { name: "Gunakan tema terang" }).click();
  await page.emulateMedia({ reducedMotion: "no-preference" });
}
