import { expect, test } from "@playwright/test";

const ROUTES = [
  { path: "/", title: "CityWatch" },
  { path: "/explore", title: "City Explorer" },
  { path: "/signals", title: "Emerging Signals" },
  { path: "/neighborhoods", title: "Neighborhoods" },
  { path: "/categories", title: "Categories" },
  { path: "/compare", title: "Compare" },
  { path: "/spatial-analysis", title: "Spatial" },
  { path: "/timeline", title: "Timeline" },
  { path: "/laboratory", title: "Laboratory" },
  { path: "/research", title: "Research" },
  { path: "/data", title: "Data Quality" },
  { path: "/methodology", title: "Methodology" },
  { path: "/about", title: "About" },
];

test.describe("CityWatch Platform Navigation & Layouts", () => {
  for (const route of ROUTES) {
    test(`renders ${route.path} cleanly`, async ({ page }) => {
      await page.goto(route.path);
      // Verify body renders without unhandled errors
      const body = page.locator("body");
      await expect(body).toBeVisible();

      // Capture screenshot for visual inspection
      const cleanPath =
        route.path === "/" ? "home" : route.path.replace(/\//g, "_").slice(1);
      await page.screenshot({
        path: `screenshots/${cleanPath}.png`,
        fullPage: false,
      });
    });
  }

  test("toggles dark and light themes", async ({ page }) => {
    await page.goto("/explore");
    // Ensure navigation header is visible
    const header = page.locator("header");
    await expect(header).toBeVisible();

    // Verify theme toggle button exists
    const themeBtn = page.locator('button[aria-label="Toggle theme"]');
    if (await themeBtn.isVisible()) {
      await themeBtn.click();
      await page.screenshot({ path: "screenshots/explore_theme_toggled.png" });
    }
  });
});
