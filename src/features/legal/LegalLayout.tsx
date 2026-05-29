import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function LegalLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="mx-auto max-w-2xl px-4 py-8">
      <Link to="/" className="text-sm text-[var(--color-primary)]">
        ← もどる
      </Link>
      <h1 className="mt-4 mb-6 text-2xl font-extrabold">{title}</h1>
      <div className="space-y-4 leading-relaxed text-[var(--color-ink)]">{children}</div>
    </article>
  );
}
