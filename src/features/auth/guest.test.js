// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import { getGuestId, clearGuestId } from './guest';
beforeEach(() => localStorage.clear());
describe('guest id', () => {
    it('guest_ 接頭辞で生成され、永続(同じ id を返す)', () => {
        const a = getGuestId();
        expect(a).toMatch(/^guest_/);
        expect(getGuestId()).toBe(a);
    });
    it('clear すると次回は新 id', () => {
        const a = getGuestId();
        clearGuestId();
        const b = getGuestId();
        expect(b).toMatch(/^guest_/);
        expect(b).not.toBe(a);
    });
});
