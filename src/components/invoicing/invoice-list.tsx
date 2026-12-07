"use client"

import { useState } from "react"
import { Save, Check, Loader2, ExternalLink, Calendar, DollarSign, Eye, MoreVertical, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { InvoiceDetails } from "./invoice-details"
import { InvoicePagination } from "./invoice-pagination"
import type { Invoice } from "@/types/invoice"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

const statusConfig = {
  paid: {
    label: "Paid",
    className: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20",
    icon: Check,
  },
  unpaid: {
    label: "Unpaid",
    className: "bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20",
    icon: Calendar,
  },
  overdue: {
    label: "Overdue",
    className: "bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20",
    icon: Calendar,
  },
}

interface InvoiceListProps {
  invoices: Invoice[]
  onUpdateLexofficeId: (invoiceId: string, lexofficeId: string) => Promise<void>
  onUpdateInvoiceStatus: (invoiceId: string, status: "paid" | "unpaid") => Promise<void>
  onDeleteInvoice: (invoiceId: string) => Promise<boolean>
  deletingIds: Set<string>
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

export function InvoiceList({
  invoices,
  onUpdateLexofficeId,
  onUpdateInvoiceStatus,
  onDeleteInvoice,
  deletingIds,
  currentPage,
  totalPages,
  onPageChange,
}: InvoiceListProps) {
  const [lexofficeIds, setLexofficeIds] = useState<{ [key: string]: string }>({})
  const [savingId, setSavingId] = useState<string | null>(null)
  const [savedId, setSavedId] = useState<string | null>(null)
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [invoiceToDelete, setInvoiceToDelete] = useState<Invoice | null>(null)

  const handleLexofficeIdChange = (invoiceId: string, value: string) => {
    setLexofficeIds((prev) => ({ ...prev, [invoiceId]: value }))
  }

  const handleSaveLexofficeId = async (invoiceId: string) => {
    const newId = lexofficeIds[invoiceId]
    if (typeof newId !== "string") return

    setSavingId(invoiceId)
    try {
      await onUpdateLexofficeId(invoiceId, newId)
      setSavedId(invoiceId)
      setTimeout(() => setSavedId(null), 2000)
    } catch (error) {
      // Error handled by hook
    } finally {
      setSavingId(null)
    }
  }

  const handleViewDetails = (invoice: Invoice) => {
    setSelectedInvoice(invoice)
    setIsDetailsOpen(true)
  }

  const handleCloseDetails = () => {
    setIsDetailsOpen(false)
    setSelectedInvoice(null)
  }

  const handleStatusUpdate = async (invoiceId: string, status: "paid" | "unpaid") => {
    await onUpdateInvoiceStatus(invoiceId, status)
  }

  const handleDeleteClick = (invoice: Invoice) => {
    setInvoiceToDelete(invoice)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (invoiceToDelete) {
      const success = await onDeleteInvoice(invoiceToDelete.id!)
      if (success) {
        setDeleteDialogOpen(false)
        setInvoiceToDelete(null)
      }
    }
  }

  const handleDeleteCancel = () => {
    setDeleteDialogOpen(false)
    setInvoiceToDelete(null)
  }

  if (invoices.length === 0) {
    return (
      <Card className="bg-slate-800/30 border-slate-700/50 p-12">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 bg-slate-700/50 rounded-full flex items-center justify-center mb-4">
            <DollarSign className="h-8 w-8 text-slate-500" />
          </div>
          <h3 className="text-lg font-semibold text-slate-300 mb-2">No Invoices Yet</h3>
          <p className="text-slate-500 max-w-sm mx-auto">
            Your invoices will appear here once you start billing clients for completed review removals.
          </p>
        </div>
      </Card>
    )
  }

  return (
    <>
      <div className="bg-slate-800/20 border border-slate-700/50 rounded-xl overflow-hidden backdrop-blur-sm">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-slate-700/50 bg-slate-800/30">
                <TableHead className="text-slate-300 font-semibold">Customer</TableHead>
                <TableHead className="text-slate-300 font-semibold">Invoice Date</TableHead>
                <TableHead className="text-slate-300 font-semibold">Amount</TableHead>
                <TableHead className="text-slate-300 font-semibold">Status</TableHead>
                <TableHead className="text-slate-300 font-semibold">Lexoffice ID</TableHead>
                <TableHead className="text-slate-300 font-semibold text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((invoice, index) => {
                const isSaving = savingId === invoice.id
                const isSaved = savedId === invoice.id
                const isDeleting = deletingIds.has(invoice.id!)
                const currentValue = lexofficeIds[invoice.id!] ?? invoice.lexofficeId ?? ""
                const hasChanged =
                  typeof lexofficeIds[invoice.id!] === "string" &&
                  lexofficeIds[invoice.id!] !== (invoice.lexofficeId ?? "")

                const statusInfo = statusConfig[invoice.status]
                const StatusIcon = statusInfo.icon

                return (
                  <TableRow
                    key={invoice.id}
                    className={`border-slate-700/30 hover:bg-slate-800/20 transition-colors ${
                      index % 2 === 0 ? "bg-slate-900/10" : "bg-slate-800/10"
                    } ${isDeleting ? "opacity-50" : ""}`}
                  >
                    <TableCell className="font-medium text-slate-200">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-lg flex items-center justify-center">
                          <span className="text-xs font-bold text-slate-300">
                            {invoice.customerName.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <span>{invoice.customerName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-300">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-slate-500" />
                        {new Date(invoice.invoiceDate).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-200 font-semibold">
                      <div className="flex items-center gap-1">
                        <DollarSign className="h-4 w-4 text-emerald-400" />
                        {invoice.total.toFixed(2)}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`${statusInfo.className} transition-colors`}>
                        <StatusIcon className="mr-1 h-3 w-3" />
                        {statusInfo.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Input
                          type="text"
                          value={currentValue}
                          onChange={(e) => handleLexofficeIdChange(invoice.id!, e.target.value)}
                          placeholder="Enter ID..."
                          disabled={isDeleting}
                          className="h-9 bg-slate-700/50 border-slate-600/50 text-slate-200 placeholder:text-slate-500 focus:border-slate-500 focus:ring-slate-500/20 disabled:opacity-50"
                        />
                        {currentValue && (
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={isDeleting}
                            className="h-9 w-9 p-0 text-slate-400 hover:text-slate-300 disabled:opacity-50"
                            onClick={() => window.open(`https://lexoffice.com/invoice/${currentValue}`, "_blank")}
                          >
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center gap-2 justify-end">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isDeleting}
                          onClick={() => handleViewDetails(invoice)}
                          className="bg-slate-700/50 border-slate-600/50 text-slate-300 hover:bg-slate-600/50 disabled:opacity-50"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleSaveLexofficeId(invoice.id!)}
                          variant="outline"
                          disabled={!hasChanged || isSaving || isSaved || isDeleting}
                          className={`min-w-[80px] transition-all disabled:opacity-50 ${
                            isSaved
                              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20"
                              : "bg-slate-700/50 border-slate-600/50 text-slate-300 hover:bg-slate-600/50"
                          }`}
                        >
                          {isSaving ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : isSaved ? (
                            <>
                              <Check className="mr-2 h-4 w-4" />
                              Saved
                            </>
                          ) : (
                            <>
                              <Save className="mr-2 h-4 w-4" />
                              Save
                            </>
                          )}
                        </Button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0" disabled={isDeleting}>
                              {isDeleting ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <MoreVertical className="h-4 w-4" />
                              )}
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="bg-slate-800 text-slate-200 border-slate-700">
                            <DropdownMenuItem onClick={() => handleStatusUpdate(invoice.id!, "paid")}>
                              Mark as Paid
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleStatusUpdate(invoice.id!, "unpaid")}>
                              Mark as Unpaid
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-slate-700" />
                            <DropdownMenuItem
                              onClick={() => handleDeleteClick(invoice)}
                              className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete Invoice
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </div>
      <InvoicePagination currentPage={currentPage} totalPages={totalPages} onPageChange={onPageChange} />
      <InvoiceDetails invoice={selectedInvoice} isOpen={isDetailsOpen} onClose={handleCloseDetails} />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="bg-slate-900 border-slate-700">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-slate-100">Delete Invoice</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400">
              Are you sure you want to delete the invoice for{" "}
              <span className="font-semibold text-slate-200">{invoiceToDelete?.customerName}</span>? This action cannot
              be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={handleDeleteCancel}
              className="bg-slate-700 border-slate-600 text-slate-300 hover:bg-slate-600"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700 text-white border-red-600"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
