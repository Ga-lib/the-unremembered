import { useEffect, useRef, type ReactNode } from 'react';

/** A sheet of paper laid over the book. The browser's own dialog keeps focus inside and handles the Escape key. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    const cameFrom = document.activeElement;
    element.showModal();
    return () => {
      element.close();
      // The sheet has already left the page by now, so the browser no longer gives focus back by itself.
      if (cameFrom instanceof HTMLElement) cameFrom.focus();
    };
  }, []);
  return (
    <dialog ref={dialog} className="sheet" aria-labelledby="sheet-title" onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === dialog.current) onClose(); }}>
      <div className="sheet-body">
        <header><h2 id="sheet-title">{title}</h2><button type="button" onClick={onClose}>Close</button></header>
        {children}
      </div>
    </dialog>
  );
}
