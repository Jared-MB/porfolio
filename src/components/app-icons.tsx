"use client";

import {
  AppWindow,
  File,
  FileArchive,
  FileText,
  Folder,
  SettingsIcon,
} from "lucide-react";
import Image from "next/image";
import type { RouteKey } from "@/lib/routes";
import { cn } from "@/lib/utils";

/**
 * Sin `label` el ícono es decorativo: el dock ya nombra el botón con el título
 * de la ventana, y repetirlo en el `alt` haría que el lector lo diga dos veces.
 */
type AppIconProps = { className?: string; label?: string };

export function GithubIcon({ className, label }: AppIconProps) {
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: sin `label` es decorativo y lleva `aria-hidden`.
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      className={className}
      aria-hidden={label ? undefined : true}
    >
      {label && <title>{label}</title>}
      <path
        fill="black"
        d="M12 .297c-6.63 0-12 5.373-12 12c0 5.303 3.438 9.8 8.205 11.385c.6.113.82-.258.82-.577c0-.285-.01-1.04-.015-2.04c-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729c1.205.084 1.838 1.236 1.838 1.236c1.07 1.835 2.809 1.305 3.495.998c.108-.776.417-1.305.76-1.605c-2.665-.3-5.466-1.332-5.466-5.93c0-1.31.465-2.38 1.235-3.22c-.135-.303-.54-1.523.105-3.176c0 0 1.005-.322 3.3 1.23c.96-.267 1.98-.399 3-.405c1.02.006 2.04.138 3 .405c2.28-1.552 3.285-1.23 3.285-1.23c.645 1.653.24 2.873.12 3.176c.765.84 1.23 1.91 1.23 3.22c0 4.61-2.805 5.625-5.475 5.92c.42.36.81 1.096.81 2.22c0 1.606-.015 2.896-.015 3.286c0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"
      />
    </svg>
  );
}

export function RedCrossIcon({ className, label }: AppIconProps) {
  return (
    <Image
      src="/cruz-roja.avif"
      alt={label ?? ""}
      className={cn("aspect-8/9 object-contain", className)}
      width={64}
      height={72}
    />
  );
}

export function GstIcon({ className, label }: AppIconProps) {
  return (
    <Image
      src="/gst.avif"
      alt={label ?? ""}
      className={cn("object-contain", className)}
      width={48}
      height={48}
    />
  );
}

export function KristallIcon({ className, label }: AppIconProps) {
  return (
    <Image
      src="/kristall.webp"
      alt={label ?? ""}
      className={className}
      width={48}
      height={48}
    />
  );
}

/**
 * El ícono de cada ventana, para quien solo conoce su id (el dock). `file` es
 * la plantilla de las ventanas por documento, que no tienen ícono en el
 * escritorio.
 */
export const APP_ICONS: Record<RouteKey, React.ComponentType<AppIconProps>> = {
  home: FileText,
  cv: FileText,
  github: GithubIcon,
  documents: Folder,
  file: File,
  "red-cross": RedCrossIcon,
  gst: GstIcon,
  kristall: KristallIcon,
  "open-js-chat": AppWindow,
  dayos: FileArchive,
  sfb: FileArchive,
  "are-we-playing": AppWindow,
  settings: SettingsIcon,
};
