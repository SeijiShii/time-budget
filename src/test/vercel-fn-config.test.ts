// @vitest-environment node
import { describe, it, expect } from "vitest";
import { RAW_BODY_ROUTES, vcConfigObject } from "../../scripts/vercel-fn-config.mjs";

describe("vercel-fn-config (CF-20260607-001 raw body 保持)", () => {
  it("Stripe webhook ルートは RAW_BODY_ROUTES に含まれる", () => {
    expect(RAW_BODY_ROUTES.has("support/webhook")).toBe(true);
  });

  it("webhook は shouldAddHelpers:false (生バイト保持、署名検証が壊れない)", () => {
    expect(vcConfigObject("support/webhook").shouldAddHelpers).toBe(false);
  });

  it("通常ルートは shouldAddHelpers:true", () => {
    expect(vcConfigObject("entries/index").shouldAddHelpers).toBe(true);
    expect(vcConfigObject("activities/[id]").shouldAddHelpers).toBe(true);
    expect(vcConfigObject("hub/service-info").shouldAddHelpers).toBe(true);
  });

  it("vcConfigObject は runtime/handler/launcherType を含む", () => {
    const c = vcConfigObject("support/webhook");
    expect(c.runtime).toBe("nodejs20.x");
    expect(c.handler).toBe("index.mjs");
    expect(c.launcherType).toBe("Nodejs");
  });
});
