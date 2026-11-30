import { siInstagram } from "simple-icons";

/** Glifo oficial do Instagram (simple-icons, CC0). Decorativo: quem nomeia é o link. */
export function InstagramLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor" className={className}>
      <path d={siInstagram.path} />
    </svg>
  );
}
