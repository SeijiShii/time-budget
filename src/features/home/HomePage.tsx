import { useState } from "react";
import { useActivities, useCreateActivity } from "../activity/useActivities";
import { useCreateEntry } from "../time-entry/useEntries";
import { EntryForm, type EntryFormValues } from "../time-entry/EntryForm";
import { MoodFace } from "../mood/MoodFace";
import { SubmitButton } from "@/components/ui/SubmitButton";
import type { ActivityWithStats } from "@/types/models";

/** ホーム = 記録の入口。O41 リード文 + 活動選択 + 記録入力。 */
export function HomePage() {
  const { data: activities, isLoading } = useActivities();
  const createActivity = useCreateActivity();
  const createEntry = useCreateEntry();
  const [selected, setSelected] = useState<ActivityWithStats | null>(null);
  const [newName, setNewName] = useState("");
  const [saved, setSaved] = useState(false);

  const handleAdd = async () => {
    const name = newName.trim();
    if (!name) return;
    const created = await createActivity.mutateAsync(name);
    setNewName("");
    setSelected(created);
  };

  const handleSubmit = async (values: EntryFormValues) => {
    if (!selected) return;
    await createEntry.mutateAsync({ activityId: selected.id, values });
    setSaved(true);
    setSelected(null);
    setTimeout(() => setSaved(false), 2500);
  };

  if (selected) {
    return (
      <div className="py-6">
        <button
          onClick={() => setSelected(null)}
          className="text-sm text-[var(--color-primary)]"
        >
          ← 戻る
        </button>
        <div className="mt-4">
          <EntryForm
            activityName={selected.name}
            suggestedMood={selected.avgMood}
            onSubmit={handleSubmit}
            submitting={createEntry.isPending}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="py-6">
      <section className="rounded-[var(--radius-lg)] bg-[var(--color-surface-alt)] p-5">
        <h1 className="text-xl font-extrabold">やったことを記録しよう</h1>
        <p className="mt-2 text-sm text-[var(--color-ink-muted)]">
          時間の家計簿は、何に時間を使ったか・それが良い時間だったかを記録して、あとから振り返るアプリです。―良い時間も残念な時間も―
        </p>
      </section>

      {saved && (
        <p
          role="status"
          className="mt-4 rounded-[var(--radius)] bg-[var(--color-mood-very-good)]/15 px-4 py-2 text-sm"
        >
          記録しました 🎉
        </p>
      )}

      <section className="mt-6" aria-label="やったことを選ぶ">
        <h2 className="mb-3 text-sm font-bold text-[var(--color-ink-muted)]">
          やったことを選ぶ
        </h2>
        {isLoading ? (
          <p className="text-sm text-[var(--color-ink-muted)]">読み込み中…</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {activities?.map((a) => (
              <li key={a.id}>
                <button
                  onClick={() => setSelected(a)}
                  className="flex items-center gap-2 rounded-full border border-[var(--color-line)] bg-[var(--color-surface)] px-4 py-2 text-sm font-bold transition hover:border-[var(--color-primary)]"
                >
                  <MoodFace mood={a.avgMood} size={20} />
                  {a.name}
                  {a.entryCount > 0 && (
                    <span className="text-xs font-normal text-[var(--color-ink-muted)]">
                      {a.totalMin}分
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-6" aria-label="新しいやったことを追加">
        <div className="flex gap-2">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="新しくやったこと（例: ジョギング）"
            aria-label="新しいやったこと"
            maxLength={100}
            className="flex-1 rounded-[var(--radius)] border border-[var(--color-line)] px-3 py-2"
          />
          <SubmitButton
            onSubmit={handleAdd}
            disabled={!newName.trim()}
            overlayLabel="追加中…"
            className="rounded-[var(--radius)] bg-[var(--color-accent)] px-4 py-2 font-bold text-[var(--color-ink)] disabled:opacity-50"
          >
            追加
          </SubmitButton>
        </div>
      </section>
    </div>
  );
}
