import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "@/lib/utils"

const typographyVariants = cva("", {
  variants: {
    variant: {
      h1: "text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-balance",
      h2: "text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight",
      h3: "text-xl sm:text-2xl lg:text-3xl font-semibold tracking-tight",
      h4: "text-lg sm:text-xl lg:text-2xl font-semibold tracking-tight",
      p: "text-base sm:text-base lg:text-lg leading-7",
      lead: "text-lg sm:text-xl lg:text-2xl text-muted-foreground",
      blockquote: "text-base sm:text-lg italic border-l-2 pl-6",
      code: "text-sm bg-muted rounded font-mono font-semibold",
      large: "text-base sm:text-lg lg:text-xl font-semibold",
      small: "text-xs sm:text-sm font-medium leading-none",
    },
    align: {
      left: "text-left",
      center: "text-center",
      right: "text-right",
    },
  },
  defaultVariants: {
    align: "left",
  },
})

export interface TypographyProps
  extends React.HTMLAttributes<HTMLElement>,
    VariantProps<typeof typographyVariants> {
  asChild?: boolean
}

export function Typography({
  className,
  variant,
  align,
  asChild = false,
  ...props
}: TypographyProps) {
  const Comp = asChild ? Slot : "p"

  return (
    <Comp
      className={cn(typographyVariants({ variant, align }), className)}
      {...props}
    />
  )
}
