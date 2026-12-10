"use client";

import { RotateCcw } from "lucide-react";
import { resetIconPositions } from "@/hooks/use-icon-positions";
import { useLocale } from "@/i18n/locale-context";

/** Devuelve todos los íconos del escritorio a su lugar original. */
export function ResetIconsButton() {
  const { chrome } = useLocale();

  return (
    <button
      type="button"
      onClick={resetIconPositions}
      className="inline-flex min-h-11 touch-manipulation items-center gap-2 rounded-md border border-current/15 px-3 text-sm hover:bg-current/10 focus-visible:bg-current/10 active:bg-current/15"
    >
      <RotateCcw className="size-4" aria-hidden />
      {chrome.resetIcons}
    </button>
  );
}
