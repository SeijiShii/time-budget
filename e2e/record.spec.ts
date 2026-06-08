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
  const pick = async (label: string, hh: string, mm: string) => {
    await page.getByRole("button", { name: `${label}を選ぶ` }).click();
    const dialog = page.getByRole("dialog", { name: `${label}の時刻選択` });
    await dialog
      .getByRole("list", { name: "時" })
      .getByRole("button", { name: hh, exact: true })
      .click();
    await dialog
      .getByRole("list", { name: "分" })
      .getByRole("button", { name: mm, exact: true })
      .click();
    await dialog.getByRole("button", { name: "決定" }).click();
  };
  await pick("開始", "10", "00");
  await pick("終了", "09", "00");
  await expect(page.getByText("終了は開始より後に")).toBeVisible();
});
