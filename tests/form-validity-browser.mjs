import assert from "node:assert/strict";

export async function expectDisabled(button, disabled) {
  const element = await button.elementHandle();
  try {
    await button.page().waitForFunction(({ element, disabled }) => element.disabled === disabled, { element, disabled }, { timeout: 10000 });
  } finally {
    await element.dispose();
  }
  assert.equal(await button.isDisabled(), disabled);
}

export async function checkRoutineValidity(form) {
  const submit = form.getByRole("button", { name: "Tambah pengeluaran rutin", exact: true });
  const name = form.getByLabel("Nama pengeluaran");
  const amount = form.getByLabel("Anggaran per hari (Rp)");
  await expectDisabled(submit, true);
  await name.fill("   ");
  await amount.fill("0");
  await expectDisabled(submit, true);
  await name.fill("Sarapan");
  await expectDisabled(submit, false);
  for (const day of await form.getByRole("checkbox").all()) {
    if (await day.isChecked()) await day.press("Space");
  }
  await expectDisabled(submit, true);
  await form.getByRole("checkbox", { name: "Senin", exact: true }).press("Space");
  await expectDisabled(submit, false);
  await amount.fill("");
  await expectDisabled(submit, true);
  await amount.fill("2147483648");
  await expectDisabled(submit, true);
  await amount.fill("0");
  await expectDisabled(submit, false);
  await name.fill("");
  await expectDisabled(submit, true);
  for (const day of await form.getByRole("checkbox").all()) {
    if (!(await day.isChecked())) await day.press("Space");
  }
}

export async function checkExpenseValidity(page) {
  const submit = page.getByRole("button", { name: "Simpan pengeluaran", exact: true });
  const name = page.getByLabel("Untuk apa?");
  const amount = page.getByLabel("Nominal (Rp)");
  const date = page.getByLabel("Tanggal pengeluaran");
  const initialDate = await date.inputValue();
  await expectDisabled(submit, true);
  await name.fill("Transportasi");
  await amount.fill("0");
  await expectDisabled(submit, true);
  await amount.fill("10000");
  await expectDisabled(submit, false);
  await date.fill("");
  await expectDisabled(submit, true);
  await date.fill("2099-01-01");
  await expectDisabled(submit, true);
  await date.fill(initialDate);
  await expectDisabled(submit, false);
  await name.fill("  ");
  await expectDisabled(submit, true);
  await name.fill("Transportasi");
  await amount.fill("");
  await expectDisabled(submit, true);
  assert.equal(await amount.inputValue(), "");
  assert.equal(await page.locator('input[name="amount"]').inputValue(), "");
  await amount.fill("10000");
  await expectDisabled(submit, false);
}
