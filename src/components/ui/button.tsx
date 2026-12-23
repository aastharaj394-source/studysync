import { type ButtonHTMLAttributes, forwardRef } from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-150 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background cursor-pointer [&_svg]:pointer-events-none [&_svg]:shrink-0 active:translate-y-[1px]",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[2px_2px_0_rgba(112,28,57,0.4)] hover:opacity-92",
        navy: "bg-[#701C39] text-[#FFF9EA] shadow-[2px_2px_0_#25216B] hover:bg-[#55142B]",
        lavender:
          "bg-lavender-soft text-lavender-foreground border border-lavender/30 hover:bg-lavender-soft/80",
        teal: "bg-teal-soft text-teal-foreground border border-teal/30 hover:bg-teal-soft/80",
        secondary:
          "bg-[#FFCC32] text-[#25216B] border border-[#25216B]/20 shadow-[2px_2px_0_#25216B] hover:bg-[#FFD85E]",
        outline:
          "border border-border-strong bg-card text-foreground shadow-[0_1px_0_rgba(37,33,107,0.08)] hover:bg-muted/80 hover:border-foreground/40",
        ghost: "text-muted-foreground hover:bg-muted hover:text-foreground",
        destructive: "bg-destructive text-destructive-foreground shadow-xs hover:opacity-92",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-8.5 rounded-lg px-3 text-xs font-semibold",
        lg: "h-12 rounded-xl px-6 text-[15px] font-bold",
        icon: "h-9 w-9 rounded-lg",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
