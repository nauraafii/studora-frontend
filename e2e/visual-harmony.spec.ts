import { expect, test } from "@playwright/test";

test("dashboard distinguishes scheduled duration and keeps its empty deadline state compact", async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem("studora-app-state"));
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Rencana sesi minggu ini" })).toBeVisible();
  const emptyDeadlines = page.locator(".dashboard-deadline-empty");
  await expect(emptyDeadlines).toBeVisible();
  const minHeight = await emptyDeadlines.evaluate((element) => parseFloat(getComputedStyle(element).minHeight));
  expect(minHeight).toBeLessThan(160);
});

test("mobile planner explains that more dates are available by scrolling", async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem("studora-app-state"));
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto("/perencana-belajar");

  const strip = page.locator(".week-strip");
  await expect(strip).toBeVisible();
  await expect(page.getByText("Geser untuk tanggal lainnya")).toBeVisible();
  const dimensions = await strip.evaluate((element) => ({ clientWidth: element.clientWidth, scrollWidth: element.scrollWidth }));
  expect(dimensions.scrollWidth).toBeGreaterThan(dimensions.clientWidth);
  const finalScroll = await strip.evaluate((element) => {
    element.scrollLeft = element.scrollWidth;
    return element.scrollLeft;
  });
  expect(finalScroll).toBeGreaterThan(0);
});

test("tablet planner explains horizontal date navigation when the strip is constrained", async ({ page }) => {
  await page.addInitScript(() => localStorage.removeItem("studora-app-state"));
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto("/perencana-belajar");

  const strip = page.locator(".week-strip");
  await expect(strip).toBeVisible();
  await expect(page.getByText("Geser untuk tanggal lainnya")).toBeVisible();
  const dimensions = await strip.evaluate((element) => ({ clientWidth: element.clientWidth, scrollWidth: element.scrollWidth }));
  expect(dimensions.scrollWidth).toBeGreaterThan(dimensions.clientWidth);
});

test("reduced-motion preference does not cause a hydration mismatch", async ({ page }) => {
  const hydrationErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error" && /hydrated|hydration/i.test(message.text())) {
      hydrationErrors.push(message.text());
    }
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Ruang belajar Anda" })).toBeVisible();
  expect(hydrationErrors).toEqual([]);
});
