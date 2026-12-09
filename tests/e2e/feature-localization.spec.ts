import { expect, test } from "@playwright/test";

const locales = [
  { path: "pt-br", tag: "pt-BR", name: "Português (Brasil)", upload: "Enviar imagem", guide: "Como usar" },
  { path: "es", tag: "es", name: "Español", upload: "Subir imagen", guide: "Cómo usar" },
  { path: "el", tag: "el", name: "Ελληνικά", upload: "Μεταφόρτωση εικόνας", guide: "Οδηγίες χρήσης" },
];

for (const locale of locales) {
  test(`opens localized pages and metadata for ${locale.tag}`, async ({ page }) => {
    await page.goto(`/${locale.path}/`);
    await expect(page.locator("html")).toHaveAttribute("lang", locale.tag);
    await expect(page.getByText(locale.upload, { exact: true })).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://crestmaker.org/${locale.path}/`);

    await page.getByTestId("cookie-reject").click();
    await page.getByTestId("footer-guide").click();
    await expect(page.getByRole("heading", { name: locale.guide, exact: true })).toBeVisible();
    await expect(page.locator('link[rel="alternate"][hreflang="pt-BR"]')).toHaveAttribute("href", "https://crestmaker.org/pt-br/guide");
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute("href", "https://crestmaker.org/en/guide");
  });
}

test("switching languages keeps the converted image and remembers the explicit choice", async ({ page }) => {
  await page.goto("/en/");
  await page.getByTestId("cookie-reject").click();
  await page.getByTestId("upload-input").setInputFiles("tests/fixtures/sample.png");

  const download = page.getByTestId("download");
  await expect(download).toBeEnabled();
  const result = () => page.getByTestId("canvas-true").evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  const before = await result();

  await page.locator(".language-picker summary").click();
  await page.getByRole("link", { name: "Ελληνικά" }).click();
  await expect(page).toHaveURL(/\/el\/$/);
  await expect(download).toBeEnabled();
  expect(await result()).toBe(before);

  await page.goto("/es/guide");
  await expect(page.getByRole("heading", { name: "Cómo usar", exact: true })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("cm_lang"))).toBe("el");
});
