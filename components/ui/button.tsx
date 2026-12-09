import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "outline" | "quiet" | "ink";
type Size = "md" | "lg" | "sm";

const variants: Record<Variant, string> = {
  primary:
    "bg-gilt text-midnight hover:bg-gilt-bright shadow-[0_8px_24px_-10px_rgb(201_169_106/0.7)] hover:shadow-[0_12px_30px_-10px_rgb(201_169_106/0.85)]",
  ink: "bg-paper-ink text-paper hover:bg-black",
  outline: "border border-line-strong text-ivory hover:border-gilt hover:text-gilt-bright bg-ink/40",
  quiet: "text-ivory-dim hover:text-ivory underline-offset-4 hover:underline",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm",
  md: "h-11 px-6 text-[0.95rem]",
  lg: "h-13 px-8 text-base",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[0.01em] whitespace-nowrap",
    "transition-[background-color,color,border-color,box-shadow,transform] duration-300 ease-book active:scale-[0.98]",
    "disabled:pointer-events-none disabled:opacity-50",
    variant !== "quiet" && sizes[size],
    variants[variant],
    className,
  );
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant; size?: Size };

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, size, className)} {...props} />;
}

type LinkButtonProps = ComponentProps<typeof Link> & { variant?: Variant; size?: Size; children: ReactNode };

export function LinkButton({ variant, size, className, ...props }: LinkButtonProps) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}
