import Image from "next/image";
import { cn } from "@/lib/utils/cn";

const motion = { wave: "studdy-dance", jump: "studdy-hop", rocket: "studdy-fly", detective: "studdy-sway", highlight: "studdy-sway", papers: "studdy-run", stones: "studdy-hop", think: "studdy-sway", trophy: "studdy-hop", dizzy: "studdy-wobble" };
export type Pose = keyof typeof motion;

/** Studdy, the little book mascot from Amni. Decorative, so hidden from screen readers. */
export const Mascot = ({ pose, size = 120, className, priority }: { pose: Pose; size?: number; className?: string; priority?: boolean }) => (
  <span aria-hidden className={cn("studdy", motion[pose], className)}>
    <Image src={`/studdy/${pose}.webp`} alt="" width={size} height={size} priority={priority} />
  </span>
);
