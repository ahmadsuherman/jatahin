import * as fs from "node:fs";
import { expectDisabled } from "./form-validity-browser.mjs";

export async function captureAppPreviews(page, origin) {
  fs.mkdirSync("artifacts/ux-preview", { recursive: true });
  await page.setViewportSize({ width: 390, height: 780 });
  for (const [name, route] of [["saldo", "/beranda"], ["checklist", "/hari-ini"], ["pengeluaran", "/profil/template"]]) {
    await page.goto(`${origin}${route}`);
    await page.evaluate(() => document.fonts.ready);
    if (name === "pengeluaran") {
      await page.addStyleTag({ content: "#tambah-pengeluaran { margin-bottom: 120px; }" });
      const add = page.locator("#tambah-pengeluaran");
      await add.getByLabel("Nama pengeluaran").fill("Makan sore");
      await add.getByLabel("Anggaran per hari (Rp)").fill("20000");
      await expectDisabled(add.getByRole("button", { name: "Tambah pengeluaran rutin", exact: true }), false);
      await add.getByRole("heading").click();
      await add.evaluate((element) => window.scrollTo(0, element.getBoundingClientRect().top + scrollY - 24));
    } else if (name === "checklist") {
      const section = page.locator("main > div > section.glass").first();
      await section.evaluate((element) => window.scrollTo(0, element.getBoundingClientRect().top + scrollY - 24));
    } else {
      await page.getByRole("heading", { level: 1 }).waitFor();
      await page.getByRole("button", { name: "Sembunyikan nominal", exact: true }).waitFor();
      await page.evaluate(() => window.scrollTo(0, 0));
    }
    const position = await page.evaluate(() => scrollY);
    for (const theme of ["light", "dark"]) {
      if (theme === "dark") await page.getByRole("button", { name: "Gunakan tema gelap" }).click();
      await page.getByRole("button", { name: theme === "dark" ? "Gunakan tema terang" : "Gunakan tema gelap" }).waitFor();
      await page.waitForFunction((color) => getComputedStyle(document.body).color === color, theme === "dark" ? "rgb(237, 243, 236)" : "rgb(25, 58, 50)");
      await page.evaluate((top) => window.scrollTo(0, top), position);
      await page.screenshot({ path: `artifacts/ux-preview/${name}${theme === "dark" ? "-dark" : ""}.png` });
    }
    await page.getByRole("button", { name: "Gunakan tema terang" }).click();
  }
  await page.setViewportSize({ width: 390, height: 844 });
}
