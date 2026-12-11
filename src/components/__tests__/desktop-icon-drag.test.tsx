import { Desktop, DesktopApp } from "@dayos/core";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { DesktopIcon, DesktopIconText } from "@/components/ui/desktop";
import { stripLocale } from "@/i18n/config";
import {
  BOOT_STYLE_ID,
  bootScript,
  parseCells,
  STORAGE_KEY,
} from "@/lib/icon-positions";

/**
 * jsdom no hace layout: el escritorio mide 1000×800 en el origen y el ícono
 * está en (16, 16) más lo que diga su `transform`. Alcanza para que el cálculo
 * de la celda al soltar tenga números reales.
 */
function mockLayout(desktop: HTMLElement) {
  vi.spyOn(HTMLElement.prototype, "offsetParent", "get").mockReturnValue(
    desktop,
  );
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
    function (this: HTMLElement) {
      if (this === desktop) return new DOMRect(0, 0, 1000, 800);
      const [, x = "0", y = "0"] =
        /translate3d\((-?[\d.]+)px, (-?[\d.]+)px/.exec(this.style.transform) ??
        [];
      return new DOMRect(16 + Number(x), 16 + Number(y), 96, 120);
    },
  );
  HTMLElement.prototype.setPointerCapture = () => {};
}

/**
 * Movimiento reducido (el encaje no anima) y, salvo que se pida, un viewport de
 * escritorio. Antes de montar: el escritorio pregunta si apila al renderizar.
 */
function mockMatchMedia({ phone = false } = {}) {
  window.matchMedia = ((query: string) => ({
    matches: query.includes("max-width")
      ? phone
      : query.includes("reduced-motion"),
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as never;
}

function renderIcon(id = "/en/github", { phone = false } = {}) {
  const onClick = vi.fn();
  mockMatchMedia({ phone });
  render(
    <Desktop data-testid="desktop" stackBelow={768}>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: solo espía si el clic burbujea. */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: ídem. */}
      <div onClick={onClick}>
        <DesktopApp id={id}>
          <DesktopIcon>
            <DesktopIconText>Github</DesktopIconText>
          </DesktopIcon>
        </DesktopApp>
      </div>
    </Desktop>,
  );
  mockLayout(screen.getByTestId("desktop"));
  return { icon: screen.getByRole("button", { name: "Github" }), onClick };
}

const pointer = { pointerId: 1, button: 0, isPrimary: true };

function drag(icon: HTMLElement, dx: number, dy: number) {
  fireEvent.pointerDown(icon, { ...pointer, clientX: 0, clientY: 0 });
  fireEvent.pointerMove(icon, { ...pointer, clientX: dx, clientY: dy });
}

const stored = () => parseCells(localStorage.getItem(STORAGE_KEY));

// El `localStorage` experimental de Node tapa al de jsdom y llega vacío.
beforeEach(() => {
  const data = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, String(value)),
    removeItem: (key: string) => data.delete(key),
    clear: () => data.clear(),
  });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.getElementById(BOOT_STYLE_ID)?.remove();
});

describe("DesktopIcon drag", () => {
  test("dropping past the threshold snaps to a cell and swallows the click", () => {
    const { icon, onClick } = renderIcon();
    drag(icon, 250, 130);
    expect(icon.hasAttribute("data-dragging")).toBe(true);
    act(() => {
      fireEvent.pointerUp(icon, { ...pointer, clientX: 250, clientY: 130 });
    });
    fireEvent.click(icon);

    expect(stored()).toEqual({ "/github": { col: 2, row: 1 } });
    expect(icon.style.position).toBe("absolute");
    expect(icon.hasAttribute("data-dragging")).toBe(false);
    expect(onClick).not.toHaveBeenCalled();
  });

  test("on a phone the icon doesn't drag and a tap still opens it", () => {
    const { icon, onClick } = renderIcon("/en/github", { phone: true });
    drag(icon, 250, 130);
    expect(icon.hasAttribute("data-dragging")).toBe(false);
    expect(icon.style.transform).toBe("");
    fireEvent.pointerUp(icon, { ...pointer, clientX: 250, clientY: 130 });
    fireEvent.click(icon);

    expect(stored()).toEqual({});
    expect(onClick).toHaveBeenCalledOnce();
  });

  test("a move under the threshold is still a click", () => {
    const { icon, onClick } = renderIcon();
    drag(icon, 2, 1);
    fireEvent.pointerUp(icon, pointer);
    fireEvent.click(icon);

    expect(stored()).toEqual({});
    expect(onClick).toHaveBeenCalledOnce();
  });

  test("Escape cancels the drag without saving", () => {
    const { icon } = renderIcon();
    drag(icon, 250, 130);
    fireEvent.keyDown(window, { key: "Escape" });
    fireEvent.pointerUp(icon, pointer);

    expect(stored()).toEqual({});
    expect(icon.style.transform).toBe("");
  });

  test("the key is the same in every locale", () => {
    expect(stripLocale("/en/github")).toBe("/github");
    expect(stripLocale("/es/github")).toBe("/github");
    expect(stripLocale("/es")).toBe("/");
    expect(stripLocale("linkedin")).toBe("linkedin");
  });

  test("the reset puts the icon back in the grid", async () => {
    const { resetIconPositions } = await import("@/hooks/use-icon-positions");
    const { icon } = renderIcon();
    drag(icon, 250, 130);
    act(() => {
      fireEvent.pointerUp(icon, { ...pointer, clientX: 250, clientY: 130 });
    });
    act(() => resetIconPositions());

    expect(stored()).toEqual({});
    expect(icon.style.position).toBe("");
  });
});

describe("parseCells", () => {
  test("a `__proto__` key stays data and never swaps the prototype", () => {
    const cells = parseCells(
      '{"__proto__":{"col":1,"row":2},"/github":{"col":0,"row":0}}',
    );
    expect(Object.getPrototypeOf(cells)).toBe(Object.prototype);
    expect(Object.hasOwn(cells, "__proto__")).toBe(true);
    expect(cells["/github"]).toEqual({ col: 0, row: 0 });
    // Nada se coló en los objetos del resto de la app.
    expect(({} as Record<string, unknown>).col).toBeUndefined();
  });
});

describe("bootScript", () => {
  const run = () => new Function(bootScript)();
  const style = () => document.getElementById(BOOT_STYLE_ID)?.textContent;

  test("writes one rule per valid saved cell", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        "/github": { col: 2, row: 1 },
        "/cv.pdf": { col: 0, row: 3 },
      }),
    );
    run();
    expect(style()).toContain('[data-icon-key="/cv.pdf"]');
    expect(parseCells(localStorage.getItem(STORAGE_KEY))).toHaveProperty(
      "/cv.pdf",
    );
    expect(style()).toContain('[data-icon-key="/github"]>[data-desktop-icon]');
    expect(style()).toContain("left:min(240px, 100% - 112px)");
    expect(style()).toContain("top:min(152px, 100% - 136px)");
  });

  test("ignores corrupt data and keys that could escape the selector", () => {
    localStorage.setItem(STORAGE_KEY, "{not json");
    expect(run).not.toThrow();
    expect(style()).toBeUndefined();

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        '"]{}body{display:none}': { col: 0, row: 0 },
        "/cv": { col: -1, row: 0.5 },
      }),
    );
    run();
    expect(style()).toBeUndefined();
  });

  test("React removes the boot style once it owns the positions", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ "/github": { col: 0, row: 0 } }),
    );
    run();
    expect(style()).toBeDefined();
    renderIcon();
    expect(style()).toBeUndefined();
  });
});
