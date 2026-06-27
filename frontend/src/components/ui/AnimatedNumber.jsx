import { useEffect, useRef, useState } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';

export default function AnimatedNumber({ value, className = '', format }) {
  const spring = useSpring(0, { stiffness: 90, damping: 18, mass: 0.8 });
  const display = useTransform(spring, (v) =>
    format ? format(Math.round(v)) : String(Math.round(v))
  );
  const [text, setText] = useState('0');
  const prev = useRef(value);

  useEffect(() => {
    spring.set(value);
    prev.current = value;
  }, [value, spring]);

  useEffect(() => {
    return display.on('change', (v) => setText(v));
  }, [display]);

  return (
    <motion.span className={className} aria-live="polite">
      {text}
    </motion.span>
  );
}
