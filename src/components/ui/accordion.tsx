"use client"

import type React from "react"
import { createContext, useContext, useState, useCallback, useRef, useEffect } from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/libs/utils"

// Context for accordion group
type AccordionGroupContextType = {
  currentId: string | undefined
  setCurrentId: React.Dispatch<React.SetStateAction<string | undefined>>
}

const AccordionGroupContext = createContext<AccordionGroupContextType | undefined>(undefined)

// Context for individual accordion
type AccordionContextType = {
  isOpen: boolean
  toggle: () => void
}

const AccordionContext = createContext<AccordionContextType | undefined>(undefined)

// Accordion Group component
export function AccordionGroup({ children, className }: React.PropsWithChildren<{ className?: string }>) {
  const [currentId, setCurrentId] = useState<string | undefined>()

  return (
    <AccordionGroupContext.Provider value={{ currentId, setCurrentId }}>
      <div className={className}>{children}</div>
    </AccordionGroupContext.Provider>
  )
}

// Accordion component
interface AccordionProps {
  className?: string
  children?: React.ReactNode
  defaultOpen?: boolean
}

export function Accordion({ children, className, defaultOpen = false }: AccordionProps) {
  const id = useRef(`accordion-${Math.random().toString(36).substring(2, 9)}`).current
  const groupContext = useContext(AccordionGroupContext)

  const [isOpen, setIsOpen] = useState(defaultOpen)

  // If in a group, use the group's state
  const isOpenInGroup = groupContext ? groupContext.currentId === id : isOpen

  const toggle = useCallback(() => {
    if (groupContext) {
      groupContext.setCurrentId((prev) => (prev === id ? undefined : id))
    } else {
      setIsOpen((prev) => !prev)
    }
  }, [groupContext, id])

  return (
    <AccordionContext.Provider value={{ isOpen: isOpenInGroup, toggle }}>
      <div className={cn("border border-gray-700 rounded-md overflow-hidden mb-2", className)}>{children}</div>
    </AccordionContext.Provider>
  )
}

// Accordion Trigger component
export function AccordionTrigger({ children, className }: React.PropsWithChildren<{ className?: string }>) {
  const context = useContext(AccordionContext)

  if (!context) {
    throw new Error("AccordionTrigger must be used within an Accordion")
  }

  return (
    <button
      onClick={context.toggle}
      className={cn(
        "flex w-full justify-between items-center p-4 text-left bg-gray-800 hover:bg-gray-700 transition-colors",
        className,
      )}
    >
      <div>{children}</div>
      <ChevronDown
        className={cn(
          "h-4 w-4 text-gray-400 transition-transform duration-200",
          context.isOpen && "transform rotate-180",
        )}
      />
    </button>
  )
}

// Accordion Content component
export function AccordionContent({ children, className }: React.PropsWithChildren<{ className?: string }>) {
  const context = useContext(AccordionContext)
  const contentRef = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | undefined>(undefined)

  if (!context) {
    throw new Error("AccordionContent must be used within an Accordion")
  }

  useEffect(() => {
    if (contentRef.current) {
      setHeight(context.isOpen ? contentRef.current.scrollHeight : 0)
    }
  }, [context.isOpen, children])

  return (
    <div
      className="overflow-hidden transition-[height] duration-300 ease-out"
      style={{ height: height ? `${height}px` : "0px" }}
    >
      <div ref={contentRef} className={cn("p-4 bg-gray-800/50", className)}>
        {children}
      </div>
    </div>
  )
}
