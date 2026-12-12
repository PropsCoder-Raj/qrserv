import { useRef, useEffect } from 'react';
import { motion as Motion } from 'framer-motion';

export default function CategoryTabs({ categories, activeId, onSelect }) {
  const scrollRef = useRef(null);
  const tabRefs = useRef({});

  useEffect(() => {
    const container = scrollRef.current;
    const el = tabRefs.current[activeId];
    if (!container || !el) return undefined;

    const rafId = requestAnimationFrame(() => {
      const containerRect = container.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      const left =
        container.scrollLeft +
        (elRect.left - containerRect.left) -
        container.clientWidth / 2 +
        elRect.width / 2;
      const maxLeft = Math.max(0, container.scrollWidth - container.clientWidth);
      container.scrollTo({
        left: Math.max(0, Math.min(left, maxLeft)),
        behavior: 'smooth',
      });
    });

    return () => cancelAnimationFrame(rafId);
  }, [activeId, categories.length]);

  return (
    <div
      ref={scrollRef}
      className="relative flex gap-2 overflow-x-auto px-4 py-3 scrollbar-hide"
      style={{ scrollbarWidth: 'none' }}
    >
      {categories.map((cat) => {
        const isActive = activeId === cat._id;
        return (
          <Motion.button
            key={cat._id}
            ref={(el) => {
              if (el) tabRefs.current[cat._id] = el;
              else delete tabRefs.current[cat._id];
            }}
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect(cat._id)}
            style={{
              backgroundColor: isActive
                ? 'var(--qr-primary, var(--color-primary))'
                : 'var(--qr-bg, var(--color-surface))',
              color: isActive
                ? '#FFFFFF'
                : 'var(--qr-text-muted, var(--color-text-secondary))',
              borderColor: isActive
                ? 'var(--qr-primary, var(--color-primary))'
                : 'var(--qr-border, var(--color-border))',
              borderRadius: 'var(--qr-btn-radius, 9999px)',
            }}
            className="shrink-0 border px-3.5 py-1.5 text-xs font-semibold transition"
          >
            {cat.name}
          </Motion.button>
        );
      })}
    </div>
  );
}
