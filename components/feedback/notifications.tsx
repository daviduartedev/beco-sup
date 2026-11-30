"use client";

import { CircleCheckIcon, CircleXIcon, InfoIcon, LoaderCircleIcon, TriangleAlertIcon, XIcon } from "lucide-react";
import { ToastContainer, cssTransition, type CloseButtonProps } from "react-toastify/unstyled";

const transition = cssTransition({ enter: "beco-toast-enter", exit: "beco-toast-exit", collapseDuration: 150 });

function CloseNotification({ closeToast }: CloseButtonProps) {
  return (
    <button type="button" aria-label="Fechar notificação" onClick={closeToast} className="absolute top-1.5 right-1.5 grid size-control place-items-center rounded-md text-muted-foreground outline-none hover:bg-secondary hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring">
      <XIcon aria-hidden className="size-4" />
    </button>
  );
}

export function Notifications() {
  return (
    <div data-react-aria-top-layer>
      <ToastContainer
        position="top-right"
        theme="light"
        autoClose={4500}
        limit={3}
        newestOnTop
        closeOnClick={false}
        pauseOnHover
        pauseOnFocusLoss
        draggable="touch"
        transition={transition}
        className="beco-toast-container"
        toastClassName="beco-toast"
        closeButton={CloseNotification}
        aria-label="Notificações da Beco. Pressione Alt + T para acessar."
        icon={({ type, isLoading }) => {
          const Icon = isLoading ? LoaderCircleIcon : type === "success" ? CircleCheckIcon : type === "error" ? CircleXIcon : type === "warning" ? TriangleAlertIcon : InfoIcon;
          return <Icon aria-hidden className={isLoading ? "size-5 animate-spin motion-reduce:animate-none" : "size-5"} />;
        }}
      />
    </div>
  );
}
