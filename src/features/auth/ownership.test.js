import { describe, it, expect } from 'vitest';
import { requireOwner, requireSignedIn, isGuest, NotFoundError, AuthRequiredError } from './ownership';
describe('ownership (SEC-001)', () => {
    it('N3: 自分のリソースは通過', () => {
        const r = { userId: 'u1', id: 'x' };
        expect(requireOwner(r, 'u1')).toBe(r);
    });
    it('E1: 他人のリソースは NotFound(存在を漏らさない)', () => {
        expect(() => requireOwner({ userId: 'u2', id: 'x' }, 'u1')).toThrow(NotFoundError);
    });
    it('存在しない(null)も NotFound', () => {
        expect(() => requireOwner(null, 'u1')).toThrow(NotFoundError);
    });
    it('isGuest: guest_ 接頭辞', () => {
        expect(isGuest('guest_abc')).toBe(true);
        expect(isGuest('user_abc')).toBe(false);
    });
    it('E2: 支援はゲストを弾く', () => {
        expect(() => requireSignedIn('guest_abc')).toThrow(AuthRequiredError);
        expect(requireSignedIn('user_abc')).toBe('user_abc');
    });
});
