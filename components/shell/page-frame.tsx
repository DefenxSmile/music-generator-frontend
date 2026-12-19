import type { ReactNode } from "react";

/** Shared inset for titled app pages so titles and cards share one left edge. */
export function PageFrame({ children }: { children: ReactNode }) {
  return (
    <main className="px-4 pb-16 pt-10 sm:pt-14">
      <div className="mx-auto w-full max-w-5xl">{children}</div>
    </main>
  );
}
