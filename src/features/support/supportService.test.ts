// @vitest-environment node
import { describe, it, expect, beforeEach } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { createSupportCheckout, handleSupportWebhook } from "./supportService";
import {
  WebhookSignatureError,
  type PaymentProvider,
  type WebhookEvent,
} from "./paymentProvider";

const DDL = `
CREATE TABLE cost_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id text,
  provider text NOT NULL, metric text NOT NULL, count integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now());
`;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let db: any;
beforeEach(async () => {
  const c = new PGlite();
  db = drizzle(c);
  await c.exec(DDL);
});

const provider = (valid: boolean, event: WebhookEvent): PaymentProvider => ({
  createSupportCheckout: async (uid) => ({
    url: `https://stripe.test/checkout/${uid}`,
  }),
  verifyWebhook: () => {
    if (!valid) throw new WebhookSignatureError();
    return event;
  },
});

const COMPLETED: WebhookEvent = {
  type: "checkout.session.completed",
  id: "evt_1",
};

describe("supportService", () => {
  it("N1: サインイン済は checkoutUrl", async () => {
    const url = await createSupportCheckout(
      provider(true, COMPLETED),
      "user_real",
    );
    expect(url).toContain("checkout");
  });

  it("ゲストでも checkoutUrl が得られる(サインイン不要)", async () => {
    const url = await createSupportCheckout(
      provider(true, COMPLETED),
      "guest_x",
    );
    expect(url).toContain("checkout");
  });

  it("N2: 有効署名 + completed で cost_log 記録", async () => {
    const r = await handleSupportWebhook(
      db,
      provider(true, COMPLETED),
      "{}",
      "sig",
    );
    expect(r.recorded).toBe(true);
    const rows = await db
      .select()
      .from((await import("../../../db/schema")).costLog);
    expect(rows).toHaveLength(1);
  });

  it("E1(SEC-005): 署名不正は例外、記録しない", async () => {
    await expect(
      handleSupportWebhook(db, provider(false, COMPLETED), "{}", "bad"),
    ).rejects.toThrow(WebhookSignatureError);
  });

  it("B1: 重複 event は二重記録しない(冪等)", async () => {
    await handleSupportWebhook(db, provider(true, COMPLETED), "{}", "sig");
    const r2 = await handleSupportWebhook(
      db,
      provider(true, COMPLETED),
      "{}",
      "sig",
    );
    expect(r2.recorded).toBe(false);
  });

  it("completed 以外は記録しない", async () => {
    const r = await handleSupportWebhook(
      db,
      provider(true, { type: "payment_intent.created", id: "x" }),
      "{}",
      "sig",
    );
    expect(r.recorded).toBe(false);
  });
});
