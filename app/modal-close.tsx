import type { ComponentPropsWithoutRef } from "react";

type Props = Pick<ComponentPropsWithoutRef<"button">, "autoFocus" | "onClick" | "type">;

export default function ModalClose({ type = "button", ...props }: Props) {
  return (
    <button type={type} className="product-modal-close" aria-label="Close" title="Close" {...props}>
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <path d="m6 6 12 12M18 6 6 18" />
      </svg>
    </button>
  );
}
