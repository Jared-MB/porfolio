"use client";

import { DesktopApp } from "@dayos/core";
import { useWindowRoute } from "@dayos/next";
import { Minus, Square, X } from "lucide-react";
import Link from "next/link";
import { useLocale, useRoute } from "@/i18n/locale-context";
import { GithubIcon } from "./app-icons";
import { DesktopIcon, DesktopIconText } from "./ui/desktop";
import {
  Window,
  WindowActions,
  WindowClose,
  WindowContent,
  WindowExpand,
  WindowHeader,
  WindowMinimize,
  WindowName,
} from "./ui/window";

export function Github() {
  const href = useRoute("github");

  return (
    <DesktopApp id={href}>
      <GithubShell />
    </DesktopApp>
  );
}

function GithubShell() {
  const content = useWindowRoute();
  const href = useRoute("github");
  const { chrome } = useLocale();

  return (
    <>
      <DesktopIcon href={href}>
        <GithubIcon className="size-12" label={chrome.github} />
        <DesktopIconText>{chrome.github}</DesktopIconText>
      </DesktopIcon>
      <Window>
        <WindowHeader>
          <WindowName>
            <Link
              href="https://github.com/Jared-MB"
              target="_blank"
              rel="noreferrer noopener"
            >
              github.com/Jared-MB
            </Link>
          </WindowName>
          <WindowActions>
            <WindowMinimize>
              <Minus className="size-4" />
            </WindowMinimize>
            <WindowExpand>
              <Square className="size-4" />
            </WindowExpand>
            <WindowClose>
              <X className="size-4" />
            </WindowClose>
          </WindowActions>
        </WindowHeader>
        <WindowContent className="@container">{content}</WindowContent>
      </Window>
    </>
  );
}
