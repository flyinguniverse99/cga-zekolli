"use client"

import { v4 as uuidv4 } from "uuid"
import { toast } from "@/components/ui/toast"
import type { Invoice } from "@/types/invoice"
import { useState, useEffect, useMemo, useCallback } from "react"
import { useDebounce } from "@/hooks/use-debounce"
import { useSupabase } from "@/libs/supabase/SupabaseProvider"

export const useInvoices = () => {
  const { db, region } = useSupabase()
  const [loading, setLoading] = useState<boolean>(true)
  const [allInvoices, setAllInvoices] = useState<Invoice[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [statusFilter, setStatusFilter] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set())
  const debouncedSearchTerm = useDebounce(searchTerm, 300)

  const fetchInvoices = useCallback(async () => {
    if (!db) {
      setLoading(false)
      return
    }
    try {
      setLoading(true)

      const { data, error } = await db
        .from("invoices")
        .select("*")
        .order("invoiceDate", { ascending: false })
      if (error) throw error
      setAllInvoices(
        (data ?? []).map((invoice) => ({
          ...invoice,
          invoiceDate: new Date(invoice.invoiceDate).toISOString(),
          createdAt: new Date(invoice.createdAt || invoice.invoiceDate).toISOString(),
        })) as Invoice[],
      )
    } catch (error) {
      console.error("Error fetching invoices:", error)
      toast({
        title: "Error",
        description: "Failed to fetch invoices.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }, [db, region])

  useEffect(() => {
    fetchInvoices()
  }, [fetchInvoices])

  const filteredInvoices = useMemo(() => {
    return allInvoices
      .filter((invoice) => {
        if (statusFilter === "all") return true
        return invoice.status === statusFilter
      })
      .filter((invoice) => {
        if (!debouncedSearchTerm) return true
        return invoice.customerName.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
      })
  }, [allInvoices, statusFilter, debouncedSearchTerm])

  const paginatedInvoices = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return filteredInvoices.slice(startIndex, startIndex + itemsPerPage)
  }, [filteredInvoices, currentPage, itemsPerPage])

  const totalPages = useMemo(() => {
    return Math.ceil(filteredInvoices.length / itemsPerPage)
  }, [filteredInvoices, itemsPerPage])

  const getInvoiceById = async (invoiceId: string) => {
    if (!db) return null
    try {
      const { data, error } = await db
        .from("invoices")
        .select("*")
        .eq("id", invoiceId)
        .maybeSingle()
      if (error) throw error
      return data as Invoice | null
    } catch (error) {
      console.error("Error fetching invoice:", error)
      return null
    }
  }

  const createInvoice = async (invoiceData: Omit<Invoice, "id" | "qrCodeUrl" | "createdAt">) => {
    if (!db) return

    const invoiceId = uuidv4()
    const newInvoice: Invoice = {
      ...invoiceData,
      id: invoiceId,
      // qrCodeUrl: "", // Initially empty
      createdAt: new Date().toISOString(),
    }

    try {
      const { error } = await db.from("invoices").insert(newInvoice)
      if (error) throw error

      const finalInvoice = { ...newInvoice }
      setAllInvoices((prev) => [finalInvoice, ...prev])
      toast({
        title: "Invoice Created",
        description: "Successfully created a new invoice.",
      })
      return finalInvoice
    } catch (error) {
      console.error("Error creating invoice:", error)
      toast({
        title: "Creation Failed",
        description: (error as Error).message,
        variant: "destructive",
      })
    }
  }

  const deleteInvoice = async (invoiceId: string) => {
    if (!db) return false

    setDeletingIds((prev) => new Set(prev).add(invoiceId))

    try {
      const { error } = await db.from("invoices").delete().eq("id", invoiceId)
      if (error) throw error

      // Remove from local state
      setAllInvoices((prev) => prev.filter((inv) => inv.id !== invoiceId))

      toast({
        title: "Invoice Deleted",
        description: "Successfully deleted the invoice.",
      })

      return true
    } catch (error) {
      console.error("Error deleting invoice:", error)
      toast({
        title: "Delete Failed",
        description: "Failed to delete the invoice.",
        variant: "destructive",
      })
      return false
    } finally {
      setDeletingIds((prev) => {
        const newSet = new Set(prev)
        newSet.delete(invoiceId)
        return newSet
      })
    }
  }

  const updateInvoiceField = async (invoiceId: string, field: keyof Invoice, value: any) => {
    if (!db) return
    try {
      const { error } = await db
        .from("invoices")
        .update({ [field]: value })
        .eq("id", invoiceId)
      if (error) throw error
      setAllInvoices((prev) => prev.map((inv) => (inv.id === invoiceId ? { ...inv, [field]: value } : inv)))
      toast({
        title: "Invoice Updated",
        description: `Successfully updated ${field}.`,
      })
    } catch (error) {
      console.error(`Error updating ${field}:`, error)
      toast({
        title: "Update Failed",
        description: `Failed to update ${field}.`,
        variant: "destructive",
      })
    }
  }

  const updateLexofficeId = (invoiceId: string, lexofficeId: string) =>
    updateInvoiceField(invoiceId, "lexofficeId", lexofficeId)

  const updateInvoiceStatus = (invoiceId: string, status: "paid" | "unpaid" | "overdue") =>
    updateInvoiceField(invoiceId, "status", status)

  const stats = useMemo(() => {
    const calculateStats = (invoices: Invoice[]) => {
      return invoices.reduce(
        (acc, invoice) => {
          const amount = invoice.total || 0
          acc.total++
          acc.totalAmount += amount
          if (invoice.status === "paid") {
            acc.paid++
            acc.paidAmount += amount
          } else {
            acc.unpaid++
            acc.unpaidAmount += amount
          }
          return acc
        },
        {
          total: 0,
          totalAmount: 0,
          paid: 0,
          unpaid: 0,
          paidAmount: 0,
          unpaidAmount: 0,
        },
      )
    }
    return {
      all: calculateStats(allInvoices),
      filtered: calculateStats(filteredInvoices),
      paginated: calculateStats(paginatedInvoices),
    }
  }, [allInvoices, filteredInvoices, paginatedInvoices])

  // Test function to create a sample invoice
  const createTestInvoice = async () => {
    const testInvoice = {
      customerName: "Test Customer",
      invoiceDate: new Date().toISOString(),
      total: 100.0,
      items: [
        {
          id: "1",
          description: "Test Service",
          quantity: 1,
          price: 100.0,
        },
      ],
      status: "unpaid" as const,
      reviewIds: ["test-review-1"],
    }

    return await createInvoice(testInvoice)
  }

  return {
    invoices: paginatedInvoices,
    loading,
    createInvoice,
    createTestInvoice,
    deleteInvoice,
    deletingIds,
    getInvoiceById,
    stats,
    totalInvoices: filteredInvoices.length,
    updateLexofficeId,
    updateInvoiceStatus,
    currentPage,
    setCurrentPage,
    totalPages,
    statusFilter,
    setStatusFilter,
    searchTerm,
    setSearchTerm,
    itemsPerPage,
    setItemsPerPage,
  }
}
