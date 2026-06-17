// @vitest-environment node
import { describe, it, expect, beforeEach } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import {
  handleHubServiceInfo,
  __resetServiceInfoCache,
  SERVICE_INFO_PATH,
} from "./route";
import type { ServiceInfo } from "./collect";

const DDL = `
CREATE TABLE activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id text NOT NULL,
  name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
  archived_at timestamptz);
CREATE TABLE time_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id text NOT NULL,
  activity_id uuid NOT NULL, started_at timestamptz, ended_at timestamptz,
  duration_min integer NOT NULL, mood smallint NOT NULL DEFAULT 0,
  logged_date date NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE cost_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id text,
  provider text NOT NULL, metric text NOT NULL, count integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now());
`;

const SECRET = "hub_secret_test";
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let db: any;
beforeEach(async () => {
  const raw = new PGlite();
  db = drizzle(raw);
  await raw.exec(DDL);
  __resetServiceInfoCache();
});

const base = () => ({
  method: "GET",
  path: SERVICE_INFO_PATH,
  authHeader: `Bearer ${SECRET}`,
  db,
  expectedSecret: SECRET,
});

describe("handleHubServiceInfo", () => {
  it("U5: secret 一致 + GET + 正パス → 200 + ServiceInfo", async () => {
    const r = await handleHubServiceInfo(base());
    expect(r?.status).toBe(200);
    const body = r?.body as ServiceInfo;
    expect(body.service).toBe("time-budget");
    expect(body.schemaVersion).toBe(3);
    expect(Array.isArray(body.metrics)).toBe(true);
  });

  it("U6: TTL 内はキャッシュ (同一オブジェクト)、reset で再生成", async () => {
    let t = 1000;
    const opts = { ...base(), cacheMs: 60_000, now: () => t };
    const r1 = await handleHubServiceInfo(opts);
    t = 1000 + 30_000; // TTL 内
    const r2 = await handleHubServiceInfo(opts);
    expect(r2?.body).toBe(r1?.body); // 同一参照 = collect 再実行なし
    __resetServiceInfoCache();
    const r3 = await handleHubServiceInfo(opts);
    expect(r3?.body).not.toBe(r1?.body);
  });

  it("U7: Authorization 欠落 → 401", async () => {
    const r = await handleHubServiceInfo({ ...base(), authHeader: undefined });
    expect(r?.status).toBe(401);
    expect(r?.body).toEqual({ error: "unauthorized" });
  });

  it("U8: secret 不一致 → 401", async () => {
    const r = await handleHubServiceInfo({
      ...base(),
      authHeader: "Bearer wrong",
    });
    expect(r?.status).toBe(401);
  });

  it("U9: expectedSecret 未設定 (env 欠落) → 401 (fail-safe)", async () => {
    const r = await handleHubServiceInfo({
      ...base(),
      expectedSecret: undefined,
    });
    expect(r?.status).toBe(401);
  });

  it("U10: method=POST → null (次分岐へ委譲)", async () => {
    const r = await handleHubServiceInfo({ ...base(), method: "POST" });
    expect(r).toBeNull();
  });

  it("U11: path 不一致 → null", async () => {
    const r = await handleHubServiceInfo({ ...base(), path: "/api/other" });
    expect(r).toBeNull();
  });
});
