import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "./slot";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap select-none transition-[background-color,color,border-color,box-shadow,transform] duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-accent text-accent-ink font-semibold shadow-[0_0_14px_-4px_var(--accent)] hover:brightness-110 hover:shadow-[0_0_26px_-2px_var(--accent)]",
        secondary: "border border-line bg-surface-2 text-ink hover:bg-surface-3",
        ghost: "text-ink-secondary hover:bg-surface-3 hover:text-ink",
        ds: "border border-ds/40 bg-ds/10 text-ds hover:bg-ds/20",
        de: "border border-de/40 bg-de/10 text-de hover:bg-de/20",
      },
      size: {
        sm: "h-8 px-3 text-sm",
        md: "h-10 px-4 text-sm",
        lg: "h-12 px-6 text-base",
        icon: "size-9",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Props = React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean };

/** Use `asChild` to style a Next `<Link>` as a button while keeping link semantics. */
export function Button({ className, variant, size, asChild, ...props }: Props) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
