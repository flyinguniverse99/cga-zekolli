"use client"

import type React from "react"
import { useInvoices } from "@/hooks/use-invoices"
import { BillingInsights } from "@/components/invoicing/billing-insights"
import { StatsCards } from "@/components/invoicing/stats-cards"
import { InvoiceList } from "@/components/invoicing/invoice-list"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Search, Plus } from "lucide-react"
import { useAuth } from "@/libs/supabase/auth-context"

const InvoicingPage: React.FC = () => {
  const { user, loading: userLoading } = useAuth();
  const {
    invoices,
    loading,
    updateLexofficeId,
    updateInvoiceStatus,
    deleteInvoice,
    deletingIds,
    currentPage,
    setCurrentPage,
    totalPages,
    totalInvoices,
    statusFilter,
    setStatusFilter,
    searchTerm,
    setSearchTerm,
    stats,
    createTestInvoice,
  } = useInvoices()

  if (userLoading) {
    return <div>Loading...</div>;
  }

  if (!user || user.role !== "admin") {
    return <div>You do not have permission to view this page.</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(120,119,198,0.1),transparent_50%)] pointer-events-none" />

      <div className="relative container mx-auto p-6 lg:p-8 space-y-8">
        <header className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-2">
              <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-slate-100 to-slate-300 bg-clip-text text-transparent">
                Invoice Management
              </h1>
              <p className="text-slate-400 text-lg max-w-2xl">
                Track your revenue, manage payments, and streamline your billing process.
              </p>
            </div>
            <Button onClick={createTestInvoice} className="bg-blue-600 hover:bg-blue-700 text-white">
              <Plus className="mr-2 h-4 w-4" />
              Create Test Invoice
            </Button>
          </div>
        </header>

        <BillingInsights />

        <StatsCards stats={stats} />

        <Card className="bg-slate-900/50 border-slate-700/50 backdrop-blur-sm">
          <CardHeader className="pb-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="space-y-2">
                <CardTitle className="text-2xl text-slate-100 flex items-center gap-3">
                  Invoice History
                  {totalInvoices > 0 && (
                    <Badge variant="secondary" className="bg-slate-700/50 text-slate-300">
                      {totalInvoices} Invoice{totalInvoices !== 1 ? "s" : ""}
                    </Badge>
                  )}
                </CardTitle>
                <p className="text-slate-400">Manage your invoice history and track payment status</p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 min-w-0 lg:min-w-[400px]">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                  <Input
                    type="text"
                    placeholder="Search customers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-slate-800/50 border-slate-700/50 text-slate-200 placeholder:text-slate-500 focus:border-slate-600 focus:ring-slate-600/20"
                  />
                </div>
                <div className="flex gap-1 bg-slate-800/50 border border-slate-700/50 rounded-md p-1">
                  <Button
                    size="sm"
                    variant={statusFilter === "all" ? "default" : "ghost"}
                    onClick={() => setStatusFilter("all")}
                    className={`text-xs ${
                      statusFilter === "all" ? "bg-slate-600" : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    All
                  </Button>
                  <Button
                    size="sm"
                    variant={statusFilter === "paid" ? "default" : "ghost"}
                    onClick={() => setStatusFilter("paid")}
                    className={`text-xs ${
                      statusFilter === "paid" ? "bg-emerald-600" : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Paid
                  </Button>
                  <Button
                    size="sm"
                    variant={statusFilter === "unpaid" ? "default" : "ghost"}
                    onClick={() => setStatusFilter("unpaid")}
                    className={`text-xs ${
                      statusFilter === "unpaid" ? "bg-amber-600" : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    Unpaid
                  </Button>
                </div>
              </div>
            </div>
          </CardHeader>

          <CardContent>
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-400 mb-4"></div>
                <p className="text-slate-400">Loading invoices...</p>
              </div>
            ) : (
              <InvoiceList
                invoices={invoices}
                onUpdateLexofficeId={updateLexofficeId}
                onUpdateInvoiceStatus={updateInvoiceStatus}
                onDeleteInvoice={deleteInvoice}
                deletingIds={deletingIds}
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default InvoicingPage
