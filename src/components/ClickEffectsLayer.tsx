import React, { useEffect, useState } from 'react';

interface Burst {
  id: number;
  x: number;
  y: number;
}

export const ClickEffectsLayer: React.FC = () => {
  const [bursts, setBursts] = useState<Burst[]>([]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let counter = 0;
    const handlePointerDown = (e: PointerEvent) => {
      const id = ++counter;
      setBursts((prev) => [...prev.slice(-6), { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => {
        setBursts((prev) => prev.filter((b) => b.id !== id));
      }, 560);
    };

    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => window.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  if (bursts.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-[90] overflow-hidden" aria-hidden="true">
      {bursts.map((burst) => (
        <div
          key={burst.id}
          style={{ left: burst.x, top: burst.y }}
          className="fixed w-0 h-0"
        >
          <span className="click-ripple absolute w-14 h-14 rounded-full border-2 border-[#E9D19B]/80 shadow-[0_0_16px_rgba(233,209,155,0.45)]" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <span
              key={deg}
              style={{ '--spark-angle': `${deg}deg` } as React.CSSProperties}
              className="click-spark absolute w-1 h-2.5 rounded-full bg-[#E9D19B]"
            />
          ))}
        </div>
      ))}
    </div>
  );
};
