import Image from "next/image";
import { cn } from "@/lib/utils/cn";

const motion = {
  wave: "porashona-mascot-dance",
  jump: "porashona-mascot-hop",
  rocket: "porashona-mascot-fly",
  detective: "porashona-mascot-sway",
  highlight: "porashona-mascot-sway",
  papers: "porashona-mascot-run",
  stones: "porashona-mascot-hop",
  think: "porashona-mascot-sway",
  trophy: "porashona-mascot-hop",
  dizzy: "porashona-mascot-wobble",
};
export type Pose = keyof typeof motion;

/** The Porashona learning mascot. Decorative, so hidden from screen readers. */
export const Mascot = ({
  pose,
  size = 120,
  className,
  priority,
  animated = false,
}: {
  pose: Pose;
  size?: number;
  className?: string;
  priority?: boolean;
  animated?: boolean;
}) => (
  <span aria-hidden className={cn("porashona-mascot", motion[pose], className)}>
    {animated ? (
      <picture>
        <source media="(prefers-reduced-motion: reduce)" srcSet="/brand/porashona-mascot.webp" />
        <Image src="/brand/porashona-mascot.gif" alt="" width={size} height={size} priority={priority} unoptimized sizes={`${size}px`} />
      </picture>
    ) : (
      <Image src="/brand/porashona-mascot.webp" alt="" width={size} height={size} priority={priority} sizes={`${size}px`} />
    )}
  </span>
);
