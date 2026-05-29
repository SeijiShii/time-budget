import { jsx as _jsx } from "react/jsx-runtime";
import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EntryForm } from './EntryForm';
describe('EntryForm', () => {
    it('提案ムードが prefill 表示される', () => {
        render(_jsx(EntryForm, { activityName: "\u30B8\u30E7\u30AE\u30F3\u30B0", suggestedMood: "good", onSubmit: () => { } }));
        expect(screen.getByRole('radio', { name: '良い' })).toBeChecked();
    });
    it('開始+終了を入れると経過が自動算出(自動バッジ)', async () => {
        render(_jsx(EntryForm, { activityName: "\u6563\u6B69", defaultDate: "2026-05-01", onSubmit: () => { } }));
        await userEvent.type(screen.getByLabelText('開始'), '09:00');
        await userEvent.type(screen.getByLabelText('終了'), '10:00');
        expect(screen.getByLabelText('経過時間(自動)')).toHaveTextContent('60');
    });
    it('経過のみ入力で記録(submit payload)', async () => {
        const onSubmit = vi.fn();
        render(_jsx(EntryForm, { activityName: "\u8AAD\u66F8", defaultDate: "2026-05-01", suggestedMood: "normal", onSubmit: onSubmit }));
        await userEvent.click(screen.getByRole('radio', { name: 'とても良い' }));
        await userEvent.click(screen.getByRole('button', { name: /記録する/ }));
        expect(onSubmit).toHaveBeenCalledTimes(1);
        const v = onSubmit.mock.calls[0][0];
        expect(v).toMatchObject({ durationMin: 30, mood: 'very_good', loggedDate: '2026-05-01', startedAt: null });
    });
    it('終了<開始 はエラー表示 + submit 無効', async () => {
        const onSubmit = vi.fn();
        render(_jsx(EntryForm, { activityName: "x", defaultDate: "2026-05-01", onSubmit: onSubmit }));
        await userEvent.type(screen.getByLabelText('開始'), '10:00');
        await userEvent.type(screen.getByLabelText('終了'), '09:00');
        expect(screen.getByText('終了は開始より後にしてね')).toBeInTheDocument();
        await userEvent.click(screen.getByRole('button', { name: /記録する/ }));
        expect(onSubmit).not.toHaveBeenCalled();
    });
});
