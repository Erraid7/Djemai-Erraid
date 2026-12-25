"use client";

import { Moon, Sun } from "lucide-react";
import { t } from "@/lib/i18n";
import { toggleTheme, useIsDark } from "@/lib/theme";

export function ThemeToggle() {
  const dark = useIsDark();
  const label = dark ? t.theme.toLight : t.theme.toDark;
  return (
    <button
      type="button"
      onClick={(e) => {
        const box = e.currentTarget.getBoundingClientRect();
        toggleTheme({ x: box.x + box.width / 2, y: box.y + box.height / 2 });
      }}
      aria-label={label}
      title={label}
      className="press relative grid size-10 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-surface-2 hover:text-foreground"
    >
      {/* CSS picks the icon, so it's right before React loads. */}
      <Sun className="absolute size-5 scale-0 -rotate-90 transition-transform duration-500 ease-out-expo dark:scale-100 dark:rotate-0" />
      <Moon className="size-5 transition-transform duration-500 ease-out-expo dark:scale-0 dark:rotate-90" />
    </button>
  );
}
