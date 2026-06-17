import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { Footer, SHOWCASE_URL } from "./Footer";

function renderFooter() {
  render(
    <MemoryRouter>
      <Footer />
    </MemoryRouter>,
  );
}

describe("Footer", () => {
  it("O62: showcase (ほかのアプリ) back-link が givers.work へ", () => {
    renderFooter();
    const link = screen.getByRole("link", { name: "ほかのアプリ" });
    expect(link).toHaveAttribute("href", SHOWCASE_URL);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
  });

  it("O55: legal 3 ページ + 設定への導線が到達可能", () => {
    renderFooter();
    expect(screen.getByRole("link", { name: "プライバシーポリシー" })).toHaveAttribute(
      "href",
      "/legal/privacy",
    );
    expect(screen.getByRole("link", { name: "利用規約" })).toHaveAttribute("href", "/legal/terms");
    expect(screen.getByRole("link", { name: "特定商取引法表記" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "設定" })).toHaveAttribute("href", "/settings");
  });
});
