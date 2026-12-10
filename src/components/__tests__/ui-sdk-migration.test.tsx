import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { settle } from "@ui-sdk/core/testing";
import { createAgent } from "@ui-sdk/react/agent";
import { renderToString } from "react-dom/server";
import { describe, expect, test } from "vitest";
import { ArticlesTabs } from "@/app/[locale]/red-cross/content/es/articles-tabs";
import { Tab, Tabs } from "@/components/article/tabs";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const agent = createAgent();

function Stints() {
  return (
    <Tabs label="Etapas">
      <Tab id="practice" label="Tech Lead" period="2026">
        <p>Contenido de la práctica</p>
      </Tab>
      <Tab id="service" label="Developer" period="2025">
        <p>Contenido del servicio social</p>
      </Tab>
    </Tabs>
  );
}

describe("article Tabs", () => {
  test("the server renders every panel, hidden until found", () => {
    const html = renderToString(<Stints />);
    expect(html).toContain("Contenido de la práctica");
    expect(html).toContain("Contenido del servicio social");
  });

  test("arrows wrap and select, and the list is named", async () => {
    const user = userEvent.setup();
    render(<Stints />);
    expect(screen.getByRole("tablist", { name: "Etapas" })).toBeTruthy();
    const first = screen.getByRole("tab", { name: /Tech Lead/ });
    const second = screen.getByRole("tab", { name: /Developer/ });
    expect(first.getAttribute("aria-selected")).toBe("true");

    await user.tab();
    expect(document.activeElement).toBe(first);
    await user.keyboard("{ArrowLeft}");
    expect(document.activeElement).toBe(second);
    expect(second.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel").textContent).toContain(
      "servicio social",
    );
    await user.keyboard("{ArrowRight}");
    expect(first.getAttribute("aria-selected")).toBe("true");
  });

  test("an agent can switch stints by name", async () => {
    render(<Stints />);
    const result = await agent.act({
      steps: [{ ref: "Etapas", action: "setValue", args: ["service"] }],
    });
    expect(result.ok, result.error?.message).toBe(true);
    expect(
      screen
        .getByRole("tab", { name: /Developer/ })
        .getAttribute("aria-selected"),
    ).toBe("true");
  });
});

describe("Red Cross ArticlesTabs", () => {
  test("is a named tab list and only mounts the selected panel", async () => {
    const user = userEvent.setup();
    render(<ArticlesTabs />);
    expect(
      screen.getByRole("tablist", { name: "Etapas en la Cruz Roja" }),
    ).toBeTruthy();
    expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
    expect(
      screen.getByText(/Ingeniero de Producto/, { selector: "strong" }),
    ).toBeTruthy();

    await user.click(screen.getByRole("tab", { name: /Desarrollador/ }));
    expect(
      screen.queryByText(/Ingeniero de Producto/, { selector: "strong" }),
    ).toBeNull();
  });
});

describe("Tooltip", () => {
  test("focus opens it and the trigger is described by it", async () => {
    const user = userEvent.setup();
    render(
      <p>
        Hubo{" "}
        <Tooltip>
          <TooltipTrigger>side effects</TooltipTrigger>
          <TooltipContent>Efectos secundarios no deseados</TooltipContent>
        </Tooltip>
      </p>,
    );
    const trigger = screen.getByRole("button", { name: "side effects" });
    await user.tab();
    await act(() => settle());
    const tip = screen.getByRole("tooltip");
    expect(tip.tagName).toBe("SPAN");
    expect(tip.textContent).toContain("Efectos secundarios");
    expect(trigger.getAttribute("aria-describedby")).toBe(tip.id);
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(trigger);
  });

  test("renders inside a paragraph without invalid nesting on the server", () => {
    const html = renderToString(
      <p>
        <Tooltip>
          <TooltipTrigger>x</TooltipTrigger>
          <TooltipContent>y</TooltipContent>
        </Tooltip>
      </p>,
    );
    expect(html).not.toMatch(/<div/);
  });
});

describe("Popover", () => {
  test("opens from its trigger and is named by its title", async () => {
    const user = userEvent.setup();
    render(
      <Popover>
        <PopoverTrigger>Abrir</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Detalles</PopoverTitle>
        </PopoverContent>
      </Popover>,
    );
    await user.click(screen.getByRole("button", { name: "Abrir" }));
    await act(() => settle());
    expect(screen.getByRole("dialog", { name: "Detalles" })).toBeTruthy();
    await user.keyboard("{Escape}");
    await act(() => settle());
    expect(document.activeElement).toBe(
      screen.getByRole("button", { name: "Abrir" }),
    );
  });
});

describe("Separator", () => {
  test("is a horizontal separator by default", () => {
    render(<Separator />);
    const separator = screen.getByRole("separator");
    expect(separator.getAttribute("data-orientation")).toBe("horizontal");
  });
});
