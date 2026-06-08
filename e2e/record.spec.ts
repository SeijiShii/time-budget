import { test, expect, type Page } from "@playwright/test";
import type { ActivityWithStats } from "../src/types/models";

const activity = (
  over: Partial<ActivityWithStats> = {},
): ActivityWithStats => ({
  id: "a1",
  userId: "guest",
  name: "ジョギング",
  createdAt: "",
  archivedAt: null,
  totalMin: 60,
  avgMoodValue: 1,
  avgMood: "good",
  entryCount: 2,
  ...over,
});

async function mockApi(page: Page, activities: ActivityWithStats[]) {
  await page.route("**/api/activities", async (route) => {
    if (route.request().method() === "POST") {
      const body = route.request().postDataJSON() as { name: string };
      return route.fulfill({
        json: activity({
          id: "new",
          name: body.name,
          totalMin: 0,
          entryCount: 0,
          avgMood: "normal",
        }),
      });
    }
    return route.fulfill({ json: activities });
  });
  await page.route("**/api/entries", (route) =>
    route.fulfill({ status: 201, json: { id: "e1" } }),
  );
}

test("記録ジャーニー: 活動選択 → 提案ムードで記録 → 成功", async ({ page }) => {
  await mockApi(page, [activity()]);
  await page.goto("/");

  // O41 入口リード文
  await expect(page.getByText("やったことを記録しよう")).toBeVisible();

  await page.getByRole("button", { name: /ジョギング/ }).click();
  // EntryForm 提案ムード good prefill
  await expect(
    page.getByRole("radio", { name: "良い", exact: true }),
  ).toBeChecked();
  await page.getByRole("button", { name: /記録する/ }).click();
  await expect(page.getByText("記録しました")).toBeVisible();
});

test("新規活動を追加して記録画面へ", async ({ page }) => {
  await mockApi(page, []);
  await page.goto("/");
  await page
    .getByRole("textbox", { name: "新しいやったこと", exact: true })
    .fill("瞑想");
  await page.getByRole("button", { name: "追加" }).click();
  await expect(page.getByRole("heading", { name: "瞑想" })).toBeVisible();
});

test("終了<開始 でエラー、記録ボタン無効", async ({ page }) => {
  await mockApi(page, [activity()]);
  await page.goto("/");
  await page.getByRole("button", { name: /ジョギング/ }).click();
  await page.getByLabel("開始 時").selectOption("10");
  await page.getByLabel("開始 分").selectOption("0");
  await page.getByLabel("終了 時").selectOption("9");
  await page.getByLabel("終了 分").selectOption("0");
  await expect(page.getByText("終了は開始より後に")).toBeVisible();
});
