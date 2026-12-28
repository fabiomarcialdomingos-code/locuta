import type { ReactNode } from "react";

interface Props {
  title: string;
  emoji: string;
  children: ReactNode;
}

export function InstitutionalPage({ title, emoji, children }: Props) {
  return (
    <article className="card-surface soft-shadow rounded-[20px] p-6 md:p-10">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center gap-3 mb-6">
          <div
            className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-yellow-soft text-2xl"
            aria-hidden="true"
          >
            {emoji}
          </div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-ink-900">{title}</h1>
        </div>
        <div className="space-y-4 text-[15px] leading-relaxed text-ink-700 [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-ink-900 [&_h3]:mt-6 [&_h3]:mb-2 [&_a]:text-purple [&_a]:underline [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1">
          {children}
        </div>
      </div>
    </article>
  );
}
