import { expect, test } from "@playwright/test";

const themes = ["light", "dark"] as const;
const nestedRoutes = [
  { path: "/catatan-ringkasan", label: "Catatan & Ringkasan" },
  { path: "/agent-ai", label: "Agen AI" },
  { path: "/riwayat", label: "Riwayat" },
  { path: "/bantuan", label: "Bantuan" },
  { path: "/pengaturan", label: "Pengaturan" },
] as const;

for (const theme of themes) {
  test("direct and grouped active navigation states match in " + theme + " theme", async ({ page }) => {
    await page.addInitScript((selectedTheme) => localStorage.setItem("studora-theme", selectedTheme), theme);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/tugas-tenggat");

    const directLink = page.locator('.nav-link[aria-current="page"]');
    await expect(directLink).toContainText("Tugas");
    const directStyle = await directLink.evaluate((element) => {
      const style = getComputedStyle(element);
      return [style.backgroundColor, style.color, style.borderColor, style.fontWeight];
    });

    for (const route of nestedRoutes) {
      await page.goto(route.path);
      const groupTrigger = page.locator(".nav-group-trigger.is-active");
      await expect(groupTrigger).toBeVisible();
      const groupStyle = await groupTrigger.evaluate((element) => {
        const style = getComputedStyle(element);
        return [style.backgroundColor, style.color, style.borderColor, style.fontWeight];
      });
      expect(groupStyle, route.path + " should use the same active treatment as a direct route").toEqual(directStyle);

      await groupTrigger.focus();
      await page.keyboard.press("Enter");
      await expect(groupTrigger).toHaveAttribute("aria-expanded", "true");
      const activeChild = page.locator('.nav-popover .nav-link[aria-current="page"]');
      await expect(activeChild).toBeVisible();
      await expect(activeChild).toContainText(route.label);
      await expect(page.locator('.nav-popover .nav-link[aria-current="page"]')).toHaveCount(1);

      await page.keyboard.press("Escape");
      await expect(groupTrigger).toHaveAttribute("aria-expanded", "false");
      await expect(groupTrigger).toBeFocused();
    }
  });
}
