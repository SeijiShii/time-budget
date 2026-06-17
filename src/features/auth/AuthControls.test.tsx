import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";

// Clerk SDK をモック: signed 状態をモジュールスコープで切替。
let signedIn = false;
vi.mock("@clerk/clerk-react", () => ({
  SignedIn: ({ children }: { children: ReactNode }) => (signedIn ? <>{children}</> : null),
  SignedOut: ({ children }: { children: ReactNode }) => (signedIn ? null : <>{children}</>),
  SignInButton: ({ children }: { children: ReactNode }) => <>{children}</>,
  UserButton: () => <div data-testid="user-button">account</div>,
}));

// useClerkEnabled をモック (clerk 有効/無効を切替)。
let clerkEnabled = true;
vi.mock("./AuthBridge", () => ({
  useClerkEnabled: () => clerkEnabled,
}));

import { AuthControls } from "./AuthControls";

beforeEach(() => {
  signedIn = false;
  clerkEnabled = true;
});

describe("AuthControls", () => {
  it("U1: signed-out では「サインイン」ボタンを描画", () => {
    signedIn = false;
    render(<AuthControls />);
    expect(screen.getByRole("button", { name: "サインイン" })).toBeInTheDocument();
    expect(screen.queryByTestId("user-button")).not.toBeInTheDocument();
  });

  it("U1(full): full variant では同期説明文も出る", () => {
    signedIn = false;
    render(<AuthControls variant="full" />);
    expect(screen.getByText(/複数の端末で記録を同期/)).toBeInTheDocument();
  });

  it("U2: signed-in では UserButton を描画しサインインボタンは出ない", () => {
    signedIn = true;
    render(<AuthControls />);
    expect(screen.getByTestId("user-button")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "サインイン" })).not.toBeInTheDocument();
  });

  it("U3: clerk 未設定では何も描画しない (degrade)", () => {
    clerkEnabled = false;
    const { container } = render(<AuthControls />);
    expect(container).toBeEmptyDOMElement();
  });
});
