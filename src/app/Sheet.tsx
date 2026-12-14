import type { ComponentChildren } from 'preact';
import { useEffect, useRef } from 'preact/hooks';

/** Bottom sheet: dimmed backdrop, grab handle, swipe-down / Escape / backdrop to close.
 *  `decor` sits above the sheet's top edge (e.g. Patchy peeking). */
export function Sheet({ onClose, label, children, decor, class: cls = '' }: { onClose: () => void; label: string; children: ComponentChildren; decor?: ComponentChildren; class?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const startY = useRef<number | null>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    ref.current?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <>
      <div class="dim" onClick={onClose} />
      <div class="sheet-wrap">
        {decor && <div class="sheet-decor">{decor}</div>}
        <div
          class={`sheet ${cls}`} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} ref={ref}
          onTouchStart={(e) => { startY.current = e.touches[0].clientY; }}
          onTouchEnd={(e) => {
            if (startY.current !== null && e.changedTouches[0].clientY - startY.current > 90 && (ref.current?.scrollTop ?? 0) <= 0) onClose();
            startY.current = null;
          }}
        >
          <div class="grab" />
          {children}
        </div>
      </div>
    </>
  );
}
