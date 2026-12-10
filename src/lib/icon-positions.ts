/**
 * Geometría y persistencia de los íconos del escritorio. Sin `"use client"` a
 * propósito: el layout (servidor) importa `bootScript` y el ícono (cliente)
 * importa las mismas fórmulas, así los dos nunca colocan un ícono distinto.
 *
 * Lo que se guarda es la celda absoluta del escritorio y no un desplazamiento
 * desde el lugar original: los grupos de íconos usan `ml-auto`/`mt-auto` y su
 * lugar cambia con el viewport, así que un desplazamiento llevaría el ícono a
 * otro sitio al redimensionar.
 */

export type IconCell = { col: number; row: number };
export type IconCells = Record<string, IconCell>;

export const STORAGE_KEY = "desktop-icon-positions";
export const BOOT_STYLE_ID = "desktop-icons-boot";

/** El padding del escritorio (`p-4`): la celda 0 empieza ahí. */
export const DESKTOP_PAD = 16;
/** Tamaño del ícono: `w-24` × el alto con tres líneas de texto (el más largo). */
export const ICON_W = 96;
export const ICON_H = 120;
/** Celda = ícono + el mismo gap de 16px que usan los grids del layout. */
export const CELL_X = ICON_W + 16;
export const CELL_Y = ICON_H + 16;

/**
 * Posición de una celda contra el escritorio, que es `position: relative`.
 * El `min` la mantiene adentro cuando el viewport se achica, sin JS y sin
 * reescribir lo guardado: al volver a agrandar, el ícono regresa a su celda.
 */
export const cellLeft = (col: number) =>
  `min(${DESKTOP_PAD + col * CELL_X}px, 100% - ${DESKTOP_PAD + ICON_W}px)`;
export const cellTop = (row: number) =>
  `min(${DESKTOP_PAD + row * CELL_Y}px, 100% - ${DESKTOP_PAD + ICON_H}px)`;

/**
 * La clave termina dentro de un selector CSS entre comillas: solo rutas
 * simples. El punto hace falta para `/cv.pdf`; ni comillas ni llaves pasan.
 */
export const KEY_PATTERN = /^[\w./-]+$/;

export const isCell = (value: unknown): value is IconCell => {
  if (!value || typeof value !== "object") return false;
  const { col, row } = value as Record<string, unknown>;
  return (
    Number.isInteger(col) &&
    Number.isInteger(row) &&
    (col as number) >= 0 &&
    (row as number) >= 0
  );
};

/** Lee lo guardado descartando todo lo que no tenga la forma esperada. */
export function parseCells(raw: string | null): IconCells {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    // `fromEntries` define propiedades propias: una clave `"__proto__"` queda
    // como dato y no reemplaza el prototipo, como pasaría con `cells[key] = …`.
    return Object.fromEntries(
      Object.entries(parsed).filter(
        ([key, cell]) => KEY_PATTERN.test(key) && isCell(cell),
      ),
    );
  } catch {
    return {};
  }
}

/**
 * Corre en el `<head>` antes del primer paint, así un ícono movido aparece en
 * su celda desde el primer frame aunque la página sea estática. No toca el DOM
 * de React — solo agrega un `<style>` —, así que no hay mismatch de hidratación;
 * cuando React aplica las mismas posiciones como estilo inline, el ícono borra
 * este `<style>` para que el reset y los arrastres no peleen con reglas viejas.
 *
 * Va todo en línea porque no hay módulos ni React a esa altura: la validación
 * replica `parseCells` y las fórmulas replican `cellLeft`/`cellTop`.
 */
export const bootScript = `(()=>{try{
var c=JSON.parse(localStorage.getItem(${JSON.stringify(STORAGE_KEY)})||"null");
if(!c||typeof c!=="object")return;
var s="";
for(var k in c){
if(!${KEY_PATTERN}.test(k))continue;
var v=c[k]||{},x=v.col,y=v.row;
if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0)continue;
s+='[data-icon-key="'+k+'"]>[data-desktop-icon]{position:absolute;'+
'left:min('+(${DESKTOP_PAD}+x*${CELL_X})+'px, 100% - ${DESKTOP_PAD + ICON_W}px);'+
'top:min('+(${DESKTOP_PAD}+y*${CELL_Y})+'px, 100% - ${DESKTOP_PAD + ICON_H}px)}';
}
if(!s)return;
var e=document.createElement("style");
e.id=${JSON.stringify(BOOT_STYLE_ID)};
e.textContent=s;
document.head.appendChild(e);
}catch(_){}})();`;
