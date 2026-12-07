export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  price: number;
}

export interface Invoice {
  id: string;
  customerName: string;
  invoiceDate: string;
  total: number;
  items: LineItem[];
  status: "paid" | "unpaid" | "overdue";
  profileId?: string;
  reviewIds: string[];
  lexofficeId?: string;
  qrCodeUrl?: string;
  createdAt: string;
}
