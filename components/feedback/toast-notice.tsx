"use client";

import { useEffect, useRef } from "react";
import { notify, type NotificationKind } from "@/lib/notifications";

type Props = { kind: NotificationKind; message: string; queryKey?: string; id?: string };

export function ToastNotice({ kind, message, queryKey, id }: Props) {
  const shown = useRef("");
  useEffect(() => {
    const key = kind + ":" + message;
    if (shown.current === key) return;
    shown.current = key;
    notify[kind](message, id ?? "aviso:" + key);
    if (queryKey) {
      const url = new URL(window.location.href);
      url.searchParams.delete(queryKey);
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    }
  }, [kind, message, queryKey, id]);
  return null;
}
