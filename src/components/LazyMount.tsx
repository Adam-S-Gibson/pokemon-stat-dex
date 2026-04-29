import { ReactNode, useEffect, useRef, useState } from "react";

interface LazyMountProps {
  children: ReactNode;
  fallback?: ReactNode;
  rootMargin?: string;
}

const supportsObserver =
  typeof window !== "undefined" && typeof IntersectionObserver !== "undefined";

export const LazyMount = ({
  children,
  fallback = null,
  rootMargin = "200px",
}: LazyMountProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(!supportsObserver);

  useEffect(() => {
    if (mounted) return;
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMounted(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [mounted, rootMargin]);

  return <div ref={ref}>{mounted ? children : fallback}</div>;
};
