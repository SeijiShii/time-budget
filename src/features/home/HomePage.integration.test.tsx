// @vitest-environment happy-dom
// O59 統合: 実 react-query + fetch mock で「追加→記録画面」が hang しないことを検証
// (E2E route-mock 環境の信頼性が落ちているため、mutation 経路を unit 速度で再現確認)。
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HomePage } from "./HomePage";

const act = (over: Record<string, unknown> = {}) => ({
  id: "a1", userId: "g", name: "瞑想", createdAt: "", archivedAt: null,
  totalMin: 0, avgMoodValue: 0, avgMood: "normal", entryCount: 0, ...over,
});

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init?: RequestInit) => {
      const method = init?.method ?? "GET";
      if (url.startsWith("/api/activities") && method === "POST") {
        const body = JSON.parse(String(init!.body)) as { name: string };
        return new Response(JSON.stringify(act({ name: body.name })), { status: 200 });
      }
      if (url.startsWith("/api/activities")) {
        return new Response(JSON.stringify([]), { status: 200 });
      }
      return new Response(JSON.stringify({}), { status: 200 });
    }),
  );
});
afterEach(() => vi.unstubAllGlobals());

function wrap() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <HomePage />
    </QueryClientProvider>,
  );
}

describe("HomePage O59 統合 (実 react-query + fetch mock)", () => {
  it("追加ボタンが hang せず記録画面（heading）へ進む", async () => {
    wrap();
    await userEvent.type(
      screen.getByLabelText("新しいやったこと"),
      "瞑想",
    );
    await userEvent.click(screen.getByRole("button", { name: "追加" }));
    // mutation(POST)→ invalidate → setSelected → EntryForm heading が出れば hang していない
    await waitFor(
      () => expect(screen.getByRole("heading", { name: "瞑想", level: 2 })).toBeInTheDocument(),
      { timeout: 3000 },
    );
  });
});
