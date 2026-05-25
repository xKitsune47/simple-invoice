import { expect, test } from "@playwright/test";

test("fills invoice form and triggers PDF generation", async ({ page }) => {
  await page.goto("/");

  await page.getByTestId("invoice-number").fill("FV/E2E/01");
  await page.getByTestId("seller-name").fill("Firma E2E");

  await page.getByRole("button", { name: "Generuj PDF" }).click();

  await expect(page.getByTestId("invoice-number")).toHaveValue(/^F\/xx\/\d{2}\/\d{4}$/);
});
