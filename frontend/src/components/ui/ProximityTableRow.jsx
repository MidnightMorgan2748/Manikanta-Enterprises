import { useRef, useState } from 'react';
import { motion } from 'framer-motion';

export default function ProximityTableRow({ children, layoutId, ...rest }) {
  const ref = useRef(null);
  const [spot, setSpot] = useState(null);

  const handleMove = (e) => {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    setSpot({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <motion.tr
      ref={ref}
      data-interactive
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, height: 0, transition: { duration: 0.2 } }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMove}
      onMouseLeave={() => setSpot(null)}
      style={
        spot
          ? {
              background: `radial-gradient(140px circle at ${spot.x}px ${spot.y}px, rgba(79, 70, 229, 0.07), transparent 70%)`,
            }
          : undefined
      }
      className="group border-b border-[rgba(15,23,42,0.04)] last:border-b-0 transition-colors duration-200"
      {...rest}
    >
      {children}
    </motion.tr>
  );
}
