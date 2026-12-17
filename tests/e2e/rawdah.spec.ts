import { expect, test, type Page } from "@playwright/test";
import lessonVerses from "../../src/data/quran/lesson-verses.json";

async function onboard(page: Page) {
  await page.goto("/");
  await page.waitForURL("**/welcome");
  await page.getByRole("button", { name: "Begin" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: /Patience/ }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Garden name").fill("Test garden");
  await page.getByRole("button", { name: "Touch the soil to plant" }).click();
  await page.getByRole("button", { name: "Enter your garden" }).click();
  await page.waitForURL("**/garden");
}

test.beforeEach(async ({ page }) => {
  page.on("pageerror", (e) => {
    throw e;
  });
});

test("onboarding, daily care, duplicate protection and persistence", async ({ page }) => {
  await onboard(page);
  await expect(page.getByRole("heading", { name: "Test garden" })).toBeVisible();

  await page.getByRole("link", { name: "Open today's teaching" }).click();
  await page.waitForURL("**/today");
  await expect(page.getByRole("heading", { name: "Patience", level: 1 })).toBeVisible();
  // Exact Tanzil text for 2:153 is shown.
  const arabic = (lessonVerses as { verses: Record<string, { ar: string }> }).verses["2:153"].ar;
  expect(await page.locator("p.font-quran").first().textContent()).toContain(arabic);
  await expect(page.getByText("Draft · awaiting review by a qualified scholar")).toBeVisible();

  await page.getByRole("button", { name: /I have read/ }).click();
  await expect(page.getByRole("dialog")).toContainText("Olive tree");
  await page.getByRole("dialog").getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Read and reflected")).toBeVisible();

  // A practice can be ticked, unticked and ticked again — it counts once.
  const label = page.getByText("Approach one difficult responsibility");
  const practice = page.getByRole("checkbox", { name: /Approach one difficult/ });
  await label.click();
  await expect(practice).toBeChecked();
  await label.click();
  await expect(practice).not.toBeChecked();
  await label.click();
  await expect(practice).toBeChecked();

  await page.locator("#refl-text").fill("A quiet test reflection.");
  await page.getByRole("button", { name: "Save reflection" }).click();
  // The third act of care adds hedges along the path.
  await expect(page.getByRole("dialog")).toContainText("hedges");
  await page.keyboard.press("Escape");

  const count = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("rawdah:v1")!).state.care).length);
  expect(count).toBe(3);

  await page.reload();
  await expect(page.getByText("Read and reflected")).toBeVisible();
  await expect(page.getByText("A quiet test reflection.")).toBeVisible();
  await expect(practice).toBeChecked();
});

test("journal: write, edit and delete", async ({ page }) => {
  await onboard(page);
  await page.goto("/journal");
  await page.getByRole("button", { name: "New entry" }).click();
  await page.getByPlaceholder("What is on your heart today?").fill("First entry");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("First entry")).toBeVisible();

  await page.getByRole("button", { name: "Edit" }).click();
  await page.locator("li textarea").fill("Edited entry");
  await page.getByRole("button", { name: "Save" }).click();
  await page.reload();
  await expect(page.getByText("Edited entry")).toBeVisible();

  await page.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("button", { name: "Delete" }).last().click();
  await expect(page.getByText("Edited entry")).toHaveCount(0);
});

test("library: favourite a verse and see it under Saved", async ({ page }) => {
  await onboard(page);
  await page.goto("/surah/103");
  await page.getByRole("button", { name: /Save verse — Verse 1/ }).click();
  await page.goto("/library#saved");
  await expect(page.getByText("By time,")).toBeVisible();
});

test("Arabic interface is right-to-left", async ({ page }) => {
  await page.goto("/welcome");
  await page.getByRole("radio", { name: "العربية" }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
});

// With Cache Components, not-found inside a streamed boundary keeps HTTP 200
// (see Next.js docs: loading.md#status-codes), so check the rendered UI.
test("unknown lesson and surah show the not-found page", async ({ page }) => {
  await onboard(page);
  for (const path of ["/lesson/not-a-lesson", "/surah/115", "/surah/01"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: "This path leads nowhere" })).toBeVisible();
  }
});

test("garden signs: gather ripe fruit and read the verse that mentions it", async ({ page }) => {
  await onboard(page);
  // Seed enough participation for the pomegranate tree to bear fruit.
  await page.evaluate(() => {
    const raw = JSON.parse(localStorage.getItem("rawdah:v1")!);
    for (let i = 0; i < 12; i++) {
      const date = `2026-01-${String(i + 1).padStart(2, "0")}`;
      raw.state.care[`${date}|patience|read`] = { date, lessonId: "patience", action: "read", element: "olive", at: 1 };
    }
    raw.state.prefs.timeMode = "day";
    raw.state.prefs.weatherMode = "clear";
    localStorage.setItem("rawdah:v1", JSON.stringify(raw));
  });
  await page.reload();
  const ripe = page.getByRole("button", { name: "Ripe Pomegranates" });
  await expect(ripe).toHaveCount(4);
  await ripe.first().dispatchEvent("click");

  const sheet = page.getByRole("dialog");
  await expect(sheet).toContainText("Ar-Rahman · 55:68");
  await expect(sheet).toContainText("In both of them are fruit and palm trees and pomegranates.");
  await page.keyboard.press("Escape");

  // Gathered fruit stays gathered for the day, and the sign is remembered.
  await page.reload();
  await expect(page.getByRole("button", { name: "Ripe Pomegranates" })).toHaveCount(3);
  await page.getByRole("button", { name: "Signs and basket" }).click();
  await expect(page.getByRole("dialog")).toContainText("Pomegranates");
  await expect(page.getByRole("dialog").getByRole("img", { name: "Pomegranates" })).toHaveCount(1);
});
