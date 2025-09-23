import * as React from "react"
import * as SlotPrimitive from "@radix-ui/react-slot"
import { cn } from "@/lib/utils"

const Slot = React.forwardRef(({ className, ...props }, ref) => (
  <SlotPrimitive.Slot
    ref={ref}
    className={cn("", className)}
    {...props}
  />
))
Slot.displayName = SlotPrimitive.Slot.displayName

export { Slot }
