import { MOODS, MOOD_LABEL_JA, type Mood } from '@/types/mood';
import { MoodFace } from './MoodFace';

export interface MoodSelectorProps {
  value: Mood;
  onChange: (mood: Mood) => void;
}

/**
 * 5段階ムードセレクタ(design-system §5)。横並びの5ボタン、選択中は拡大 + リング。
 * 提案ムード(活動別平均)を value で prefill して使う。
 */
export function MoodSelector({ value, onChange }: MoodSelectorProps) {
  return (
    <div role="radiogroup" aria-label="ムード" className="flex justify-between gap-2">
      {MOODS.map((mood: Mood) => {
        const selected = mood === value;
        return (
          <button
            key={mood}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={MOOD_LABEL_JA[mood]}
            onClick={() => onChange(mood)}
            className={
              'flex flex-1 flex-col items-center gap-1 rounded-[var(--radius)] py-2 transition ' +
              (selected
                ? 'scale-110 bg-[var(--color-primary-soft)] ring-2 ring-[var(--color-primary)]'
                : 'opacity-70 hover:opacity-100')
            }
          >
            <MoodFace mood={mood} size={selected ? 40 : 32} />
            <span className="text-xs text-[var(--color-ink-muted)]">{MOOD_LABEL_JA[mood]}</span>
          </button>
        );
      })}
    </div>
  );
}
