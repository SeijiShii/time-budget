import { describe, it, expect } from 'vitest';
import { monthRange, weekRange, rangeFor } from './period';
describe('period', () => {
    it('monthRange: 月初〜月末', () => {
        expect(monthRange(new Date(2026, 4, 15))).toEqual({ from: '2026-05-01', to: '2026-05-31' });
        expect(monthRange(new Date(2026, 1, 10))).toEqual({ from: '2026-02-01', to: '2026-02-28' });
    });
    it('weekRange: 月曜〜日曜', () => {
        // 2026-05-29 は金曜 → 月曜 05-25, 日曜 05-31
        expect(weekRange(new Date(2026, 4, 29))).toEqual({ from: '2026-05-25', to: '2026-05-31' });
    });
    it('weekRange: 日曜は前週月曜始まり', () => {
        // 2026-05-31 は日曜 → 月曜 05-25
        expect(weekRange(new Date(2026, 4, 31))).toEqual({ from: '2026-05-25', to: '2026-05-31' });
    });
    it('rangeFor', () => {
        expect(rangeFor('month', new Date(2026, 4, 15)).from).toBe('2026-05-01');
        expect(rangeFor('week', new Date(2026, 4, 29)).from).toBe('2026-05-25');
    });
});
