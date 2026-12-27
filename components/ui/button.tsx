import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full text-sm font-bold transition-colors disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer",
  { variants: {
      variant: { default: "bg-primary text-primary-fg hover:opacity-90", outline: "border border-border bg-surface hover:bg-surface-2", ghost: "hover:bg-surface-2", soft: "bg-accent-soft text-primary hover:opacity-85" },
      size: { default: "h-10 px-4", sm: "h-9 px-3", lg: "h-12 px-6 text-base", icon: "size-10" },
    }, defaultVariants: { variant: "default", size: "default" } },
);
export function Button({ className, variant, size, asChild, type, ...props }: ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "button";
  return <Comp type={asChild ? undefined : type ?? "button"} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
