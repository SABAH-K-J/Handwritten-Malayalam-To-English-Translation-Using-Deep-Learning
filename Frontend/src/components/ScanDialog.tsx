import { useLayoutEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import "./workbench.css";

export function ScanDialog({ title, children, onClose }: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  useLayoutEffect(() => {
    const node = dialog.current;
    const previous = document.activeElement;
    node.showModal();
    return () => {
      node.close();
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog ref={dialog} className="scan-dialog" aria-labelledby={id}
      onCancel={event => { event.preventDefault(); onClose(); }}>
      <header>
        <img width="34" src="/lipi.svg" alt="Lipi" />
        <h2 id={id}>{title}</h2>
        <button aria-label="Close" onClick={onClose}><X /></button>
      </header>
      {children}
    </dialog>
  );
}
