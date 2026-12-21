import React, { useEffect, useRef, useState } from 'react';

interface CountUpNumberProps {
  value: number;
  decimals?: number;
  durationMs?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}

export const CountUpNumber: React.FC<CountUpNumberProps> = ({
  value,
  decimals = 0,
  durationMs = 650,
  suffix = '',
  prefix = '',
  className = '',
}) => {
  const [display, setDisplay] = useState<number>(value);
  const prevValueRef = useRef<number>(value);
  const mountedRef = useRef<boolean>(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setDisplay(value);
      prevValueRef.current = value;
      return;
    }

    const from = mountedRef.current ? prevValueRef.current : 0;
    mountedRef.current = true;
    const to = value;
    if (from === to) {
      setDisplay(to);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const step = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = from + (to - from) * eased;
      setDisplay(current);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplay(to);
        prevValueRef.current = to;
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      prevValueRef.current = to;
    };
  }, [value, durationMs]);

  const factor = Math.pow(10, decimals);
  const formatted = (Math.round(display * factor) / factor).toFixed(decimals);

  return (
    <span className={`tabular-nums ${className}`}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};
