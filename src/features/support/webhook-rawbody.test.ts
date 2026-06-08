// @vitest-environment node
// Stripe 署名検証が依存する「生 body 保持」を回帰防止する (CF-20260607-001)。
import { describe, it, expect } from "vitest";
import { Readable } from "node:stream";
import type { IncomingMessage } from "node:http";
import { readRawBody } from "../../../api/support/webhook";

const streamOf = (...parts: Buffer[]): IncomingMessage =>
  Readable.from(parts) as unknown as IncomingMessage;

describe("readRawBody (生 body 保持)", () => {
  it("複数チャンクを結合して生 UTF-8 文字列で返す", async () => {
    const raw = '{"id":"evt_1","amount":100,"note":"ありがとう"}';
    const buf = Buffer.from(raw, "utf8");
    // チャンク分割 + マルチバイト境界跨ぎを再現
    const req = streamOf(buf.subarray(0, 10), buf.subarray(10, 23), buf.subarray(23));
    expect(await readRawBody(req)).toBe(raw);
  });

  it("生バイト列をそのまま返す (再シリアライズで壊さない)", async () => {
    // JSON.parse→stringify するとキー順や空白で別バイトになり署名検証が失敗しうる。
    const raw = '{"b":1,"a":2}';
    expect(await readRawBody(streamOf(Buffer.from(raw, "utf8")))).toBe(raw);
  });

  it("空 body は空文字列", async () => {
    expect(await readRawBody(streamOf())).toBe("");
  });
});
