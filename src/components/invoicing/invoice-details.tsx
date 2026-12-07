"use client"

import { useState, useEffect } from "react"
import { X, Calendar, User, DollarSign, FileText, ExternalLink, Copy, Check, Download, QrCode } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import type { Invoice } from "@/types/invoice"
import { useRequestHistory, ReviewRequest } from "@/hooks/use-request-history"
import { exportToCsv } from "@/libs/csv-export"
import { useSupabase } from "@/libs/supabase/SupabaseProvider"
import { toast } from "@/components/ui/toast"

interface InvoiceDetailsProps {
  invoice: Invoice | null
  isOpen: boolean
  onClose: () => void
}

export function InvoiceDetails({ invoice, isOpen, onClose }: InvoiceDetailsProps) {
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const { db, region } = useSupabase()
  const { allRequests, loading: requestsLoading } = useRequestHistory({
    searchTerm: "",
    statusFilter: "all",
    reporterFilter: "all",
    profileFilter: "all",
    itemsPerPage: 10000,
  })

  if (!isOpen || !invoice) return null

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(field)
      setTimeout(() => setCopiedField(null), 2000)
    } catch (err) {
      console.error("Failed to copy text: ", err)
    }
  }

  const handleExport = () => {
    if (!invoice || !allRequests) return;

    const invoiceRequests = allRequests.filter(req => invoice.reviewIds.includes(req.id));
    
    const dataToExport = invoiceRequests.map(req => ({
      businessName: req.companyName,
      reviewer: req.reviewer,
      reviewLink: req.reviewLink,
    }));

    if (dataToExport.length > 0) {
      exportToCsv(dataToExport, `invoice_${invoice.id}_details.csv`);
    } else {
      // Handle case where no requests are found, maybe show a toast
      console.warn("No data to export for this invoice.");
    }
  };

  const handleDownloadPdf = async () => {
    if (!invoice) return;
    try {
      const { data, error } = await db.auth.getSession();
      if (error) throw error;
      if (!data.session?.access_token) throw new Error("Please sign in again to download invoices.");

      const response = await fetch(
        `/api/invoicing/pdf?invoiceId=${encodeURIComponent(invoice.id)}&region=${region}`,
        { headers: { Authorization: `Bearer ${data.session.access_token}` } },
      );
      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Failed to download the invoice PDF.");
      }

      const fileUrl = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = `invoice-${invoice.id}.pdf`;
      link.click();
      URL.revokeObjectURL(fileUrl);
    } catch (error) {
      console.error("Failed to download invoice PDF:", error);
      toast({
        title: "Download Failed",
        description: error instanceof Error ? error.message : "Could not download invoice PDF.",
        variant: "destructive",
      });
    }
  };

  const statusConfig = {
    paid: {
      label: "Paid",
      className: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      dotColor: "bg-emerald-400",
    },
    unpaid: {
      label: "Unpaid",
      className: "bg-amber-500/10 text-amber-400 border-amber-500/20",
      dotColor: "bg-amber-400",
    },
    overdue: {
      label: "Overdue",
      className: "bg-red-500/10 text-red-400 border-red-500/20",
      dotColor: "bg-red-400",
    },
  }

  const status = statusConfig[invoice.status]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-hidden bg-slate-900 border border-slate-700 rounded-xl shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-700">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 rounded-lg">
              <FileText className="h-5 w-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-slate-100">Invoice Details</h2>
              <p className="text-sm text-slate-400">Invoice #{invoice.id?.slice(-8) || "N/A"}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleDownloadPdf}
              className="text-slate-300 hover:text-slate-100 bg-slate-800 border-slate-700 hover:bg-slate-700"
            >
              <Download className="h-4 w-4 mr-2" />
              Download PDF
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExport}
              className="text-slate-300 hover:text-slate-100 bg-slate-800 border-slate-700 hover:bg-slate-700"
              disabled={requestsLoading || !allRequests}
            >
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-200 hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[calc(90vh-80px)]">
          <div className="p-6 space-y-6">
            {/* Status and Basic Info */}
            <div className="flex items-center justify-between">
              <Badge className={`${status.className} flex items-center gap-2`}>
                <div className={`w-2 h-2 rounded-full ${status.dotColor}`} />
                {status.label}
              </Badge>
              <div className="text-right">
                <p className="text-2xl font-bold text-slate-100">${invoice.total.toFixed(2)}</p>
                <p className="text-sm text-slate-400">Total Amount</p>
              </div>
            </div>

            {/* Customer Information */}
            <Card className="bg-slate-800/30 border-slate-700/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-slate-200 flex items-center gap-2">
                  <User className="h-4 w-4" />
                  Customer Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Name:</span>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-200 font-medium">{invoice.customerName}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-6 w-6 p-0 text-slate-500 hover:text-slate-300"
                      onClick={() => copyToClipboard(invoice.customerName, "customerName")}
                    >
                      {copiedField === "customerName" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Invoice Information */}
            <Card className="bg-slate-800/30 border-slate-700/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-slate-200 flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Invoice Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Invoice Date:</span>
                  <span className="text-slate-200">
                    {new Date(invoice.invoiceDate).toLocaleDateString("en-US", {
                      weekday: "short",
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Invoice ID:</span>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-200 font-mono text-sm">{invoice.id || "N/A"}</span>
                    {invoice.id && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0 text-slate-500 hover:text-slate-300"
                        onClick={() => copyToClipboard(invoice.id!, "invoiceId")}
                      >
                        {copiedField === "invoiceId" ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      </Button>
                    )}
                  </div>
                </div>
                {invoice.lexofficeId && (
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Lexoffice ID:</span>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-200 font-mono text-sm">{invoice.lexofficeId}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0 text-slate-500 hover:text-slate-300"
                        onClick={() => window.open(`https://lexoffice.com/invoice/${invoice.lexofficeId}`, "_blank")}
                      >
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* QR Code */}
            {invoice.qrCodeUrl && (
              <Card className="bg-slate-800/30 border-slate-700/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-slate-200 flex items-center gap-2">
                    <QrCode className="h-4 w-4" />
                    Payment QR Code
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex justify-center">
                  <img src={invoice.qrCodeUrl} alt="QR Code" className="w-48 h-48" />
                </CardContent>
              </Card>
            )}

            {/* Line Items */}
            <Card className="bg-slate-800/30 border-slate-700/50">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg text-slate-200 flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Line Items
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {invoice.items.map((item, index) => (
                    <div key={item.id || index}>
                      <div className="flex items-center justify-between py-3">
                        <div className="flex-1">
                          <p className="text-slate-200 font-medium">{item.description}</p>
                          <p className="text-sm text-slate-400">
                            Quantity: {item.quantity} × ${item.price.toFixed(2)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-slate-200 font-semibold">${(item.quantity * item.price).toFixed(2)}</p>
                        </div>
                      </div>
                      {index < invoice.items.length - 1 && <Separator className="bg-slate-700/50" />}
                    </div>
                  ))}

                  <Separator className="bg-slate-600/50" />

                  {/* Total */}
                  <div className="flex items-center justify-between py-3 bg-slate-700/20 rounded-lg px-4">
                    <span className="text-lg font-semibold text-slate-200">Total</span>
                    <span className="text-xl font-bold text-slate-100">${invoice.total.toFixed(2)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Review IDs */}
            {invoice.reviewIds && invoice.reviewIds.length > 0 && (
              <Card className="bg-slate-800/30 border-slate-700/50">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-slate-200">
                    Associated Reviews ({invoice.reviewIds.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-2">
                    {invoice.reviewIds.map((reviewId, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-slate-700/30 rounded-md">
                        <span className="text-slate-300 font-mono text-sm">{reviewId}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 text-slate-500 hover:text-slate-300"
                          onClick={() => copyToClipboard(reviewId, `review-${index}`)}
                        >
                          {copiedField === `review-${index}` ? (
                            <Check className="h-3 w-3" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-slate-700 bg-slate-800/30">
          <Button
            variant="outline"
            onClick={onClose}
            className="bg-slate-700/50 border-slate-600 text-slate-300 hover:bg-slate-600/50"
          >
            Close
          </Button>
          {invoice.lexofficeId && (
            <Button
              onClick={() => window.open(`https://lexoffice.com/invoice/${invoice.lexofficeId}`, "_blank")}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <ExternalLink className="mr-2 h-4 w-4" />
              View in Lexoffice
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
