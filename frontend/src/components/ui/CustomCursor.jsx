import { useEffect, useRef, useState } from 'react';

const LERP = 0.14;
const SIZE_DEFAULT = 10;
const SIZE_HOVER = 28;

export default function CustomCursor() {
  const cursorRef = useRef(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });
  const raf = useRef(null);
  const [hovering, setHovering] = useState(false);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;

    document.body.classList.add('custom-cursor-active');

    const onMove = (e) => {
      target.current = { x: e.clientX, y: e.clientY };
    };

    const onOver = (e) => {
      const el = e.target.closest(
        'button, a, [role="button"], .cursor-magnetic, tr[data-interactive], input, select'
      );
      setHovering(!!el);
    };

    const tick = () => {
      current.current.x += (target.current.x - current.current.x) * LERP;
      current.current.y += (target.current.y - current.current.y) * LERP;

      if (cursorRef.current) {
        const size = hovering ? SIZE_HOVER : SIZE_DEFAULT;
        cursorRef.current.style.transform = `translate3d(${current.current.x - size / 2}px, ${current.current.y - size / 2}px, 0)`;
        cursorRef.current.style.width = `${size}px`;
        cursorRef.current.style.height = `${size}px`;
        cursorRef.current.style.opacity = hovering ? '0.55' : '0.35';
      }
      raf.current = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseover', onOver);
    raf.current = requestAnimationFrame(tick);

    return () => {
      document.body.classList.remove('custom-cursor-active');
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseover', onOver);
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [hovering]);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="custom-cursor-dot pointer-events-none fixed left-0 top-0 z-[9999] rounded-full mix-blend-multiply"
    />
  );
}
