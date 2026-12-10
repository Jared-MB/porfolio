"use client";

import { useSyncExternalStore } from "react";
import {
  type IconCell,
  type IconCells,
  parseCells,
  STORAGE_KEY,
} from "@/lib/icon-positions";

/**
 * Store de módulo: todos los íconos leen el mismo objeto y un cambio en uno
 * (o en otra pestaña) se refleja en todos. El snapshot del servidor es una
 * constante vacía, así la hidratación siempre coincide con el HTML; las
 * posiciones reales llegan en el render siguiente.
 */
const SERVER_SNAPSHOT: IconCells = Object.freeze({}) as IconCells;

let cache: { raw: string | null; cells: IconCells } | null = null;
const listeners = new Set<() => void>();

function read(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function getSnapshot(): IconCells {
  const raw = read();
  if (cache?.raw !== raw) cache = { raw, cells: parseCells(raw) };
  return cache.cells;
}

function write(cells: IconCells) {
  try {
    if (Object.keys(cells).length === 0) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, JSON.stringify(cells));
  } catch {
    // Sin localStorage (modo privado estricto) el arrastre dura la sesión.
    cache = { raw: null, cells };
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useIconPositions(): IconCells {
  return useSyncExternalStore(subscribe, getSnapshot, () => SERVER_SNAPSHOT);
}

/** Si las posiciones vienen del store y no del snapshot vacío del servidor. */
export const isClientSnapshot = (cells: IconCells) => cells !== SERVER_SNAPSHOT;

export function setIconCell(key: string, cell: IconCell) {
  write({ ...getSnapshot(), [key]: cell });
}

export function resetIconPositions() {
  write({});
}
