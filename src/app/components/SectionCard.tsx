import type { ReactNode } from "react";

export default function SectionCard({
  id,
  title,
  children,
  spaced,
}: {
  id: string;
  title: string;
  children: ReactNode;
  spaced?: boolean;
}) {
  return (
    <section
      aria-labelledby={id}
      className={spaced ? "section-card mb-4" : "section-card"}
    >
      <h2 id={id} className="section-title">
        {title}
      </h2>
      {children}
    </section>
  );
}
