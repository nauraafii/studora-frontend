import { expect, test } from "@playwright/test";

const themes = ["light", "dark"] as const;

function getJakartaDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${value.year}-${value.month}-${value.day}`;
}

function luminance(hex: string) {
  const channels = hex.match(/[a-f\d]{2}/gi)!.map((channel) => parseInt(channel, 16) / 255);
  const [r, g, b] = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(first: string, second: string) {
  const high = Math.max(luminance(first), luminance(second));
  const low = Math.min(luminance(first), luminance(second));
  return (high + 0.05) / (low + 0.05);
}

function asRgb(hex: string) {
  const [r, g, b] = hex.match(/[a-f\d]{2}/gi)!.map((channel) => parseInt(channel, 16));
  return `rgb(${r}, ${g}, ${b})`;
}

for (const theme of themes) {
  test(`buttery-yellow roles render with readable contrast in ${theme} theme`, async ({ page }) => {
    const today = getJakartaDate();
    await page.addInitScript(({ selectedTheme, date }) => {
      localStorage.setItem("studora-theme", selectedTheme);
      localStorage.setItem("studora-app-state", JSON.stringify({
        state: {
          studySessions: [{
            id: "accent-regression-session",
            date,
            dayOffset: 0,
            startTime: "10:00",
            durationMinutes: 60,
            title: "Sesi uji aksen",
            detail: "Uji palet",
            type: "Belajar",
          }],
        },
        version: 6,
      }));
    }, { selectedTheme: theme, date: today });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Ruang belajar Anda" })).toBeVisible();

    const palette = await page.evaluate(() => {
      const styles = getComputedStyle(document.documentElement);
      return Object.fromEntries(["accent", "accent-hover", "accent-soft", "accent-ink", "accent-text", "accent-boundary", "focus-ring", "surface"].map((name) => [
        name,
        styles.getPropertyValue(`--${name}`).trim(),
      ]));
    }) as Record<string, string>;
    expect(contrastRatio(palette["accent-text"], palette.surface)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(palette["accent-text"], palette["accent-soft"])).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(palette["accent-boundary"], palette.surface)).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(palette["accent-boundary"], palette["accent-soft"])).toBeGreaterThanOrEqual(3);
    expect(contrastRatio(palette["accent-ink"], palette.accent)).toBeGreaterThanOrEqual(4.5);
    expect(palette["focus-ring"]).toBe(palette["accent-boundary"]);

    const chartBar = page.locator(".recharts-bar-rectangle path").first();
    await expect(chartBar).toBeVisible();
    const chartColors = await chartBar.evaluate((element) => ({
      fill: getComputedStyle(element).fill,
      stroke: getComputedStyle(element).stroke,
    }));
    expect(chartColors.fill).toBe(asRgb(palette.accent));
    expect(chartColors.stroke).toBe(asRgb(palette["accent-boundary"]));

    await page.goto("/pengaturan");
    const checkedSwitch = page.locator('.switch-root[data-state="checked"]').first();
    await expect(checkedSwitch).toBeVisible();
    const switchColors = await checkedSwitch.evaluate((element) => ({
      track: getComputedStyle(element).backgroundColor,
      thumb: getComputedStyle(element.querySelector(".switch-thumb")!).backgroundColor,
    }));
    expect(switchColors.track).toBe(asRgb(palette.accent));
    expect(switchColors.thumb).toBe(asRgb(palette["accent-ink"]));

    await page.goto("/workspace-ai");
    await expect(page.locator(".chat-panel")).toBeVisible();
    const firstChoice = page.locator(".chat-choice").first();
    await expect(firstChoice).toBeVisible();
    await firstChoice.click();
    await expect(firstChoice).toHaveClass(/is-selected/);
    const selectionColors = await firstChoice.evaluate((element) => ({
      background: getComputedStyle(element).backgroundColor,
      border: getComputedStyle(element).borderColor,
      stripe: getComputedStyle(document.querySelector(".chat-panel")!, "::before").backgroundColor,
    }));
    expect(selectionColors.background).toBe(asRgb(palette["accent-soft"]));
    expect(selectionColors.border).toBe(asRgb(palette["accent-boundary"]));
    expect(selectionColors.stripe).toBe(asRgb(palette.accent));

    await page.getByRole("button", { name: "Buka Asisten AI" }).click();
    const assistant = page.locator(".assistant-drawer");
    await expect(assistant).toBeVisible();
    const composer = assistant.locator(".assistant-composer textarea");
    await composer.fill("Uji warna tombol asisten");
    const sendButton = assistant.locator(".assistant-composer > button:not(:disabled)");
    const assistantColors = await sendButton.evaluate((element) => ({
      button: getComputedStyle(element).backgroundColor,
      stripe: getComputedStyle(document.querySelector(".assistant-drawer")!, "::before").backgroundColor,
    }));
    expect(assistantColors.button).toBe(asRgb(palette.accent));
    expect(assistantColors.stripe).toBe(asRgb(palette.accent));
  });
}
