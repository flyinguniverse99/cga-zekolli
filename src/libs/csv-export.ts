
// Generic CSV export function
export function exportToCsv(data: Record<string, any>[], filename: string): void {
  if (!data || data.length === 0) {
    console.warn("No data provided to export.");
    return;
  }

  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.join(','), // Header row
    ...data.map(row =>
      headers.map(fieldName => JSON.stringify(row[fieldName], (_, value) => value ?? '')).join(',')
    )
  ];

  const csvString = csvRows.join('\n');
  const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}
import type { ReviewRequest } from "@/hooks/use-request-history"

export interface CSVExportOptions {
  filename?: string
  includeHeaders?: boolean
  dateFormat?: "iso" | "locale"
}

export function exportRequestsToCSV(requests: ReviewRequest[], options: CSVExportOptions = {}): void {
  const {
    filename = `review-requests-${new Date().toISOString().split("T")[0]}.csv`,
    includeHeaders = true,
    dateFormat = "locale",
  } = options

  // Define the CSV headers and corresponding data fields
  const headers = [
    "ID",
    "Company Name",
    "Reviewer",
    "Reporter",
    "Contact Name",
    "Contact Email",
    "Review Link",
    "Review Text",
    "Status",
    "Price",
    "Attempts",
    "Tracking ID",
    "Submitted At",
    "Last Checked",
    "Screenshot URL",
    "Signature",
    "Represented Holder",
    "Headless Mode",
  ]

  // Helper function to format dates
  const formatDate = (dateValue: any): string => {
    if (!dateValue) return ""

    try {
      const date = dateValue.toDate ? dateValue.toDate() : new Date(dateValue)
      return dateFormat === "iso" ? date.toISOString() : date.toLocaleString()
    } catch (error) {
      return String(dateValue)
    }
  }

  // Helper function to escape CSV values
  const escapeCSVValue = (value: any): string => {
    if (value === null || value === undefined) return ""

    const stringValue = String(value)

    // If the value contains comma, newline, or quote, wrap it in quotes and escape internal quotes
    if (stringValue.includes(",") || stringValue.includes("\n") || stringValue.includes('"')) {
      return `"${stringValue.replace(/"/g, '""')}"`
    }

    return stringValue
  }

  // Convert requests to CSV rows
  const csvRows: string[] = []

  // Add headers if requested
  if (includeHeaders) {
    csvRows.push(headers.map((header) => escapeCSVValue(header)).join(","))
  }

  // Add data rows
  requests.forEach((request) => {
    const row = [
      request.id,
      request.companyName,
      request.reviewer,
      request.reporter || "",
      request.contactName,
      request.contactEmail,
      request.reviewLink,
      request.reviewText,
      request.status,
      request.price || 0,
      request.attempts,
      request.trackingId || "",
      formatDate(request.submittedAt),
      formatDate(request.lastChecked),
      request.screenshotUrl || "",
      request.signature,
      request.representedHolder || "",
      request.headless ? "Yes" : "No",
    ]

    csvRows.push(row.map((value) => escapeCSVValue(value)).join(","))
  })

  // Create CSV content
  const csvContent = csvRows.join("\n")

  // Create and trigger download
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")

  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", filename)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }
}

// Alternative function for exporting filtered data
export function exportFilteredRequestsToCSV(
  allRequests: ReviewRequest[],
  searchTerm: string,
  statusFilter: string,
  reporterFilter: string,
  options: CSVExportOptions = {},
): void {
  // Apply the same filters as the UI
  let filteredRequests = [...allRequests]

  // Apply search filter
  if (searchTerm) {
    const searchLower = searchTerm.toLowerCase()
    filteredRequests = filteredRequests.filter(
      (request) =>
        request.companyName.toLowerCase().includes(searchLower) ||
        request.reviewer.toLowerCase().includes(searchLower) ||
        request.reporter?.toLowerCase().includes(searchLower) ||
        request.trackingId?.toLowerCase().includes(searchLower) ||
        request.contactEmail.toLowerCase().includes(searchLower) ||
        request.contactName.toLowerCase().includes(searchLower),
    )
  }

  // Apply status filter
  if (statusFilter !== "all") {
    if (statusFilter === "invoiced") {
      filteredRequests = filteredRequests.filter((request) => !!request.invoiceId)
    } else if (statusFilter === "not-invoiced") {
      filteredRequests = filteredRequests.filter((request) => !request.invoiceId)
    } else {
      filteredRequests = filteredRequests.filter(
        (request) => request.status === statusFilter
      )
    }
  }

  // Apply reporter filter
  if (reporterFilter !== "all") {
    filteredRequests = filteredRequests.filter((request) => request.reporter === reporterFilter)
  }

  // Generate filename with filter info
  const filterSuffix = []
  if (searchTerm) filterSuffix.push(`search-${searchTerm.replace(/[^a-zA-Z0-9]/g, "-")}`)
  if (statusFilter !== "all") filterSuffix.push(`status-${statusFilter}`)
  if (reporterFilter !== "all") filterSuffix.push(`reporter-${reporterFilter.replace(/[^a-zA-Z0-9]/g, "-")}`)

  const filename = `review-requests-${new Date().toISOString().split("T")[0]}${
    filterSuffix.length > 0 ? `-${filterSuffix.join("-")}` : ""
  }.csv`

  exportRequestsToCSV(filteredRequests, { ...options, filename })
}
