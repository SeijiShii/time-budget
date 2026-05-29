import { describe, it, expect } from 'vitest';
import { MOOD_VALUE, valueToMood, MOODS, DEFAULT_MOOD } from './mood';
describe('mood', () => {
    // 正常系
    it('N1: MOOD_VALUE maps very_good to +2', () => {
        expect(MOOD_VALUE.very_good).toBe(2);
        expect(MOOD_VALUE.very_bad).toBe(-2);
        expect(MOOD_VALUE.normal).toBe(0);
    });
    it('N2: valueToMood(0) is normal', () => {
        expect(valueToMood(0)).toBe('normal');
    });
    it('N3: valueToMood(1.2) rounds to good', () => {
        expect(valueToMood(1.2)).toBe('good');
    });
    // 異常系(クランプ)
    it('E1: valueToMood(5) clamps to very_good', () => {
        expect(valueToMood(5)).toBe('very_good');
    });
    it('E2: valueToMood(-5) clamps to very_bad', () => {
        expect(valueToMood(-5)).toBe('very_bad');
    });
    // 境界値(round half away from zero)
    it('B1: valueToMood(1.5) -> very_good', () => {
        expect(valueToMood(1.5)).toBe('very_good');
    });
    it('B2: valueToMood(-1.5) -> very_bad', () => {
        expect(valueToMood(-1.5)).toBe('very_bad');
    });
    it('B3: 0.49 -> normal, 0.5 -> good', () => {
        expect(valueToMood(0.49)).toBe('normal');
        expect(valueToMood(0.5)).toBe('good');
    });
    it('NaN -> default normal', () => {
        expect(valueToMood(NaN)).toBe(DEFAULT_MOOD);
    });
    it('MOODS ordered very_bad..very_good', () => {
        expect([...MOODS]).toEqual(['very_bad', 'bad', 'normal', 'good', 'very_good']);
    });
});
