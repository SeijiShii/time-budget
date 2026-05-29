import { describe, it, expect } from 'vitest';
import { computeField, resolveDuration, roundTo15, isValidDuration, TimeCalcError } from './timeCalc';
const at = (h, m) => new Date(2026, 4, 29, h, m, 0, 0);
describe('timeCalc', () => {
    // 正常系
    it('N1: started 9:00 + ended 10:00 -> duration 60', () => {
        const r = computeField({ startedAt: at(9, 0), endedAt: at(10, 0), durationMin: null }, 'durationMin');
        expect(r.durationMin).toBe(60);
    });
    it('N2: started 9:00 + duration 90 -> ended 10:30', () => {
        const r = computeField({ startedAt: at(9, 0), endedAt: null, durationMin: 90 }, 'endedAt');
        expect(r.endedAt).toEqual(at(10, 30));
    });
    it('N3: ended 10:00 + duration 45 -> started 9:15', () => {
        const r = computeField({ startedAt: null, endedAt: at(10, 0), durationMin: 45 }, 'startedAt');
        expect(r.startedAt).toEqual(at(9, 15));
    });
    it('N4: duration only (no times) -> resolveDuration keeps it', () => {
        expect(resolveDuration({ startedAt: null, endedAt: null, durationMin: 30 })).toBe(30);
    });
    // 異常系
    it('E1: ended < started -> error', () => {
        expect(() => computeField({ startedAt: at(10, 0), endedAt: at(9, 0), durationMin: null }, 'durationMin')).toThrow(TimeCalcError);
    });
    it('E2: duration 10 (non-15) is invalid', () => {
        expect(isValidDuration(10)).toBe(false);
        expect(isValidDuration(15)).toBe(true);
    });
    // 境界値(15分丸め, nearest)
    it('B1: 9:00 -> 9:50 (50min) rounds to 45', () => {
        const r = computeField({ startedAt: at(9, 0), endedAt: at(9, 50), durationMin: null }, 'durationMin');
        expect(r.durationMin).toBe(45);
    });
    it('B2: 9:00 -> 9:53 (53min) rounds to 60', () => {
        const r = computeField({ startedAt: at(9, 0), endedAt: at(9, 53), durationMin: null }, 'durationMin');
        expect(r.durationMin).toBe(60);
    });
    it('B3: roundTo15 basics', () => {
        expect(roundTo15(0)).toBe(0);
        expect(roundTo15(7)).toBe(0);
        expect(roundTo15(8)).toBe(15);
        expect(roundTo15(52.5)).toBe(60);
    });
    it('resolveDuration: started+ended overrides duration field', () => {
        expect(resolveDuration({ startedAt: at(9, 0), endedAt: at(10, 0), durationMin: 999 })).toBe(60);
    });
});
