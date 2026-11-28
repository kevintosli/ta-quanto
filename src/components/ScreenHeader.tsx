import type { ReactNode } from "react";

export function ScreenHeader({ title, aside }: { title: string; aside?: ReactNode }) {
  return (
    <header
      className="flex items-center justify-between gap-3 px-5 pb-4"
      style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 16px)" }}
    >
      <h1 className="text-[34px] leading-[1.3] font-semibold [font-feature-settings:'ss02'_1]">
        {title}
      </h1>
      {aside}
    </header>
  );
}
