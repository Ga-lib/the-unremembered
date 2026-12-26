import { useEffect, useRef, type ReactNode } from 'react';

/** A sheet of paper laid over the book. The browser's own dialog handles focus and the Escape key. */
export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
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
