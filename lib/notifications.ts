"use client";

import { toast, type Id, type ToastOptions, type TypeOptions } from "react-toastify/unstyled";

export type NotificationKind = Exclude<TypeOptions, "default">;

function options(kind: NotificationKind, message: string): ToastOptions {
  return {
    type: kind,
    ariaLabel: message,
    role: kind === "error" || kind === "warning" ? "alert" : "status",
    autoClose: kind === "error" ? 7000 : kind === "warning" ? 6000 : 4500,
    isLoading: false,
  };
}

function show(kind: NotificationKind, message: string, id?: Id) {
  if (id && toast.isActive(id)) {
    toast.update(id, { ...options(kind, message), render: message });
    return id;
  }
  return toast(message, { ...options(kind, message), toastId: id });
}

export const notify = {
  success: (message: string, id?: Id) => show("success", message, id),
  error: (message: string, id?: Id) => show("error", message, id),
  warning: (message: string, id?: Id) => show("warning", message, id),
  info: (message: string, id?: Id) => show("info", message, id),
  loading: (message: string) => toast.loading(message, { ariaLabel: message, role: "status" }),
  settle: (id: Id, kind: NotificationKind, message: string) => {
    toast.update(id, { ...options(kind, message), render: message, delay: 0, closeButton: null, draggable: null });
  },
  dismiss: (id: Id) => toast.dismiss(id),
};
