import { jsx as _jsx } from "react/jsx-runtime";
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MoodSelector } from './MoodSelector';
describe('MoodSelector', () => {
    it('5段階すべて表示し、選択中(提案ムード)が aria-checked', () => {
        render(_jsx(MoodSelector, { value: "good", onChange: () => { } }));
        const radios = screen.getAllByRole('radio');
        expect(radios).toHaveLength(5);
        expect(screen.getByRole('radio', { name: '良い' })).toBeChecked();
        expect(screen.getByRole('radio', { name: '普通' })).not.toBeChecked();
    });
    it('クリックで onChange が呼ばれる', async () => {
        const onChange = vi.fn();
        render(_jsx(MoodSelector, { value: "normal", onChange: onChange }));
        await userEvent.click(screen.getByRole('radio', { name: 'とても良い' }));
        expect(onChange).toHaveBeenCalledWith('very_good');
    });
    it('提案ムード(残念)も prefill 表示できる', () => {
        render(_jsx(MoodSelector, { value: "bad", onChange: () => { } }));
        expect(screen.getByRole('radio', { name: '残念' })).toBeChecked();
    });
});
