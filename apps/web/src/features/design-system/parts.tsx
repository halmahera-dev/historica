import type { ReactNode } from "react";

export function Section({
  id,
  title,
  note,
  children,
}: {
  readonly id: string;
  readonly title: string;
  readonly note: string;
  readonly children: ReactNode;
}): ReactNode {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="flex scroll-mt-6 flex-col gap-10 border-t py-16"
    >
      <header className="flex flex-col gap-2">
        <h2 id={`${id}-title`} className="type-title">
          {title}
        </h2>
        <p className="max-w-xl text-sm text-muted-foreground">{note}</p>
      </header>
      {children}
    </section>
  );
}

export function Block({
  name,
  use,
  children,
}: {
  readonly name: string;
  readonly use: string;
  readonly children: ReactNode;
}): ReactNode {
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="text-sm font-medium">{name}</h3>
        <p className="text-xs text-muted-foreground">{use}</p>
      </div>
      {children}
    </div>
  );
}

export function Frame({ children }: { readonly children: ReactNode }): ReactNode {
  return (
    <div className="flex min-w-0 flex-col items-start gap-6 rounded-4xl bg-card p-6 shadow-card">
      {children}
    </div>
  );
}

export function Row({ children }: { readonly children: ReactNode }): ReactNode {
  return <div className="flex flex-wrap items-center gap-3">{children}</div>;
}
