
import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseAdminClient } from '@/libs/supabase/clients';
import { authorizeSupabaseUser } from '@/libs/supabase/server-auth';
import { renderToBuffer } from '@react-pdf/renderer';
import InvoicePDF from '@/components/invoicing/invoice-pdf';

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url);
    const invoiceId = searchParams.get('invoiceId');
    const region = searchParams.get('region');

    if (!invoiceId || !region || !['de', 'au'].includes(region)) {
        return new NextResponse('Invoice ID and a valid region are required', { status: 400 });
    }

    try {
        const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
        await authorizeSupabaseUser(region, token ?? '', 'admin');
        const db = getSupabaseAdminClient(region);
        const { data: invoiceFromDb, error: invoiceError } = await db
            .from('invoices')
            .select('*')
            .eq('id', invoiceId)
            .eq('region', region)
            .maybeSingle();
        if (invoiceError) throw invoiceError;
        if (!invoiceFromDb) {
            return new NextResponse('Invoice not found', { status: 404 });
        }

        const pdfData = {
            invoice: {
                invoiceNumber: invoiceFromDb.id || invoiceId,
                customerNumber: "12272", 
                invoiceDate: new Date(invoiceFromDb.invoiceDate).toLocaleDateString('de-DE'),
                serviceDate: new Date(invoiceFromDb.invoiceDate).toLocaleDateString('de-DE'),
                dueTerms: {
                    netDays: 5,
                    discount: {
                        percent: 2,
                        deadline: "2025-08-05", 
                        discountedTotal: invoiceFromDb.total * 0.98,
                        discountAmount: invoiceFromDb.total * 0.02
                    }
                },
                currency: "EUR",
                tax: {
                    taxable: false,
                    note: "Umsatzsteuerfreie Leistungen"
                }
            },
            vendor: {
                companyName: "Alimex Autoteile und Service GmbH",
                address: {
                    street: "Venloer Str. 16",
                    postalCode: "41569",
                    city: "Rommerskirchen",
                    country: "Germany"
                }
            },
            customer: {
                companyName: invoiceFromDb.customerName,
                address: {
                    street: "96, Shaban dhe Sami Ukshini", 
                    postalCode: "60000",
                    city: "Gjilan",
                    country: "Kosovo"
                },
                contact: {
                    email: "contact@clearrankings.info",
                    whatsapp: "+49 1628485212"
                },
                vatNumber: "812203983"
            },
            bankDetails: {
                bankName: "Paysera LT, UAB",
                iban: "LT49 3500 0100 1810 0224",
                swift: "EVIULT2VXXX"
            },
            lineItems: invoiceFromDb.items.map((item: any, index: number) => ({
                position: index + 1,
                description: item.description,
                quantity: item.quantity,
                unit: "Stück",
                unitPrice: item.price,
                totalPrice: item.quantity * item.price
            })),
            totals: {
                subTotal: invoiceFromDb.total,
                discountedTotal: invoiceFromDb.total * 0.98,
                discountAmount: invoiceFromDb.total * 0.02,
                grandTotal: invoiceFromDb.total
            },
            notes: [
                "Mit freundlichen Grüßen, Diellza Hoti",
                "Rechnung zahlbar innerhalb 5 Tagen nach Rechnungserhalt.",
                `Skonto entspricht einem Betrag von ${(invoiceFromDb.total * 0.02).toFixed(2)} €.`
            ],
            paymentCodeInstruction: "Scan for the invoice reference.",
            qrCodeUrl: invoiceFromDb.qrCodeUrl || ""
        };

        const pdfBuffer = await renderToBuffer(<InvoicePDF data={pdfData} />);

        return new NextResponse(new Uint8Array(pdfBuffer), {
            headers: {
                'Content-Type': 'application/pdf',
                'Content-Disposition': `attachment; filename="invoice-${invoiceId}.pdf"`
            }
        });
    } catch (error) {
        console.error('Error generating PDF:', error);
        return new NextResponse('Error generating PDF', { status: 500 });
    }
}
