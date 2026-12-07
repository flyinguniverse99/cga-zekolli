"use client"

import { useState, useEffect, useRef } from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/libs/utils"

interface DropdownProps {
  className?: string
  placeholder?: string
  defaultValue?: number
  options?: string[]
  onChange?: (value: number) => void
}

export function Dropdown({
  className,
  placeholder = "Select Option",
  defaultValue,
  options = [],
  onChange,
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selected, setSelected] = useState<number | undefined>(defaultValue)
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  // Handle escape key
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false)
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [])

  return (
    <div ref={dropdownRef} className={cn("relative inline-block text-left", className)}>
      <button
        type="button"
        className={cn(
          "inline-flex justify-between items-center w-full px-4 py-2 text-sm font-medium",
          "bg-gray-800 text-gray-300 border border-gray-700 rounded-md shadow-sm",
          "hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-gray-800",
        )}
        onClick={() => setIsOpen(!isOpen)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        <span className="truncate">{selected !== undefined ? options[selected] : placeholder}</span>
        <ChevronDown className="ml-2 h-4 w-4" />
      </button>

      {isOpen && (
        <div
          className={cn(
            "absolute z-10 mt-1 w-full rounded-md bg-gray-800 shadow-lg",
            "border border-gray-700 focus:outline-none",
          )}
        >
          <ul className="py-1 max-h-60 overflow-auto" role="listbox" tabIndex={-1}>
            {options.map((option, index) => (
              <li
                key={`option-${index}`}
                className={cn(
                  "cursor-pointer select-none relative py-2 pl-3 pr-9 text-gray-300",
                  "hover:bg-gray-700 hover:text-white",
                  selected === index && "bg-cyan-600/20 text-cyan-400",
                )}
                role="option"
                aria-selected={selected === index}
                onClick={() => {
                  setSelected(index)
                  setIsOpen(false)
                  onChange?.(index)
                }}
              >
                {option}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
