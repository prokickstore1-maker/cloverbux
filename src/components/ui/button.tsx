import * as React from "react";
import { cn } from "@/lib/utils";

type Variant =
  | "default"
  | "destructive"
  | "outline"
  | "secondary"
  | "ghost"
  | "link";
type Size = "default" | "sm" | "lg" | "icon";

const variantClasses: Record<Variant, string> = {
  default: "bg-primary text-primary-foreground hover:bg-[#00cf76]",
  destructive: "bg-destructive text-destructive-foreground hover:bg-rose-500",
  outline:
    "border border-border bg-[#0e1411] text-foreground hover:border-[#00b869]/50 hover:bg-accent hover:text-foreground",
  secondary:
    "border border-border bg-secondary text-secondary-foreground hover:bg-accent hover:text-foreground",
  ghost: "text-muted-foreground hover:bg-accent hover:text-foreground",
  link: "text-primary underline-offset-4 hover:underline",
};

const sizeClasses: Record<Size, string> = {
  default: "h-10 rounded-xl px-4 py-2",
  sm: "h-9 rounded-lg px-3",
  lg: "h-11 rounded-xl px-7",
  icon: "h-10 w-10 rounded-xl",
};

const buttonVariants = ({
  variant = "default",
  size = "default",
  className: extra,
}: { variant?: Variant; size?: Size; className?: string } = {}) =>
  cn(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold transition-colors duration-150",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "disabled:pointer-events-none disabled:opacity-50 cursor-pointer",
    variantClasses[variant],
    sizeClasses[size],
    extra,
  );

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => (
    <button
      className={cn(buttonVariants({ variant, size }), className)}
      ref={ref}
      {...props}
    />
  ),
);
Button.displayName = "Button";

export { Button, buttonVariants };
