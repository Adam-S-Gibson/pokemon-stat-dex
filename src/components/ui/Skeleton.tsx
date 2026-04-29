import { cn } from "@/lib/utils";

type SkeletonProps = React.HTMLAttributes<HTMLDivElement>;

export const Skeleton = ({ className, ...props }: SkeletonProps) => (
  <div
    aria-hidden
    className={cn(
      "animate-pulse bg-(--color-gb-screen-light) border-2 border-(--color-gb-ink)",
      className,
    )}
    {...props}
  />
);
