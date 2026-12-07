"use client"

import type React from "react"

import { ToastProvider } from "./toast"

export function Toaster({ children }: { children?: React.ReactNode }) {
  return <ToastProvider>{children}</ToastProvider>
}
