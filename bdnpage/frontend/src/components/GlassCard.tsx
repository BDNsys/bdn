import { useEffect, useRef, type ReactNode } from "react";

type LiquidGlassInstance = {
  supported: boolean;
  refresh: () => void;
  destroy: () => void;
};

declare global {
  interface Window {
    liquidGlass?: (
      el: HTMLElement,
      opts?: Record<string, unknown>,
    ) => LiquidGlassInstance;
  }
}

type GlassCardProps = {
  children: ReactNode;
  className?: string;
  style?: React.CSSProperties;
  scale?: number;
  chroma?: number;
  blur?: number;
};

export function GlassCard({
  children,
  className = "",
  style,
  scale = -112,
  chroma = 6,
  blur = 3,
}: GlassCardProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.liquidGlass) return;
    const instance = window.liquidGlass(el, { scale, chroma, blur });
    return () => {
      instance.destroy();
    };
  }, [scale, chroma, blur]);

  return (
    <div ref={ref} className={`glass-card ${className}`} style={style}>
      {children}
    </div>
  );
}