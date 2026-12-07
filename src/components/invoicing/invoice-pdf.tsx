import React from 'react';
import { Page, Text, View, Document, StyleSheet, Font, Image } from '@react-pdf/renderer';
import path from 'path';

// Define the absolute path to the fonts directory
const fontsDir = path.resolve(process.cwd(), 'public/fonts');

// Register fonts using local file paths
Font.register({
    family: 'Roboto',
    fonts: [
        { src: `${fontsDir}/Roboto-Regular.ttf` },
        { src: `${fontsDir}/Roboto-Bold.ttf`, fontWeight: 'bold' },
    ]
});

const styles = StyleSheet.create({
    page: {
        fontFamily: 'Roboto',
        fontSize: 10,
        padding: 40,
        backgroundColor: '#fff',
        color: '#333',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 30,
        borderBottomWidth: 2,
        borderBottomColor: '#f2f2f2',
        paddingBottom: 10,
    },
    logo: {
        width: 120,
    },
    headerRight: {
        textAlign: 'right',
    },
    companyName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#003366',
    },
    section: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
    addressBlock: {
        width: '45%',
    },
    addressTitle: {
        fontSize: 11,
        fontWeight: 'bold',
        marginBottom: 5,
        borderBottomWidth: 1,
        borderBottomColor: '#f2f2f2',
        paddingBottom: 2,
    },
    invoiceDetails: {
        textAlign: 'right',
    },
    table: {
        width: '100%',
        marginTop: 20,
    },
    tableHeader: {
        flexDirection: 'row',
        backgroundColor: '#f2f2f2',
        fontWeight: 'bold',
        padding: 8,
    },
    tableRow: {
        flexDirection: 'row',
        borderBottomWidth: 1,
        borderBottomColor: '#f2f2f2',
        padding: 8,
    },
    col_pos: { width: '10%', textAlign: 'center' },
    col_desc: { width: '50%' },
    col_qty: { width: '15%', textAlign: 'right' },
    col_price: { width: '15%', textAlign: 'right' },
    col_total: { width: '15%', textAlign: 'right' },
    totalsSection: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginTop: 20,
    },
    totalsTable: {
        width: '40%',
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 4,
    },
    totalLabel: {
        fontWeight: 'bold',
    },
    grandTotal: {
        borderTopWidth: 2,
        borderTopColor: '#333',
        marginTop: 5,
        paddingTop: 5,
    },
    notes: {
        marginTop: 40,
        fontSize: 9,
        color: '#666',
    },
    footer: {
        position: 'absolute',
        bottom: 40,
        left: 40,
        right: 40,
        textAlign: 'center',
        fontSize: 8,
        color: '#888',
        borderTopWidth: 1,
        borderTopColor: '#f2f2f2',
        paddingTop: 10,
    },
    qrCodeSection: {
        marginTop: 20,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        border: '1px solid #eee',
        padding: 15,
        borderRadius: 5,
    },
    qrCode: {
        width: 80,
        height: 80,
    },
    qrCodeText: {
        marginLeft: 15,
        width: '60%',
        fontSize: 10
    }
});

interface InvoicePDFData {
    invoice: {
        invoiceNumber: string;
        invoiceDate: string;
        serviceDate: string;
        currency: string;
        dueTerms: {
            discount: {
                percent: number;
                discountAmount: number;
            };
        };
    };
    vendor: {
        companyName: string;
        address: { street: string; postalCode: string; city: string; country: string };
    };
    customer: {
        companyName: string;
        address: { street: string; postalCode: string; city: string; country: string };
        contact?: { email?: string; whatsapp?: string };
        vatNumber?: string;
    };
    bankDetails: { bankName: string; iban: string; swift: string };
    lineItems: Array<{
        position: number;
        description: string;
        quantity: number;
        unit: string;
        unitPrice: number;
        totalPrice: number;
    }>;
    totals: { subTotal: number; grandTotal: number };
    notes: string[];
    paymentCodeInstruction: string;
    qrCodeUrl?: string;
}

interface InvoicePDFProps {
    data: InvoicePDFData;
}

const InvoicePDF = ({ data }: InvoicePDFProps) => {
    const {
        invoice,
        vendor,
        customer,
        bankDetails,
        lineItems,
        totals,
        notes,
        paymentCodeInstruction,
        qrCodeUrl
    } = data;
    
    // Construct the absolute path to the logo
    const logoPath = path.resolve(process.cwd(), 'public/placeholder-logo.png');

    return (
        <Document>
            <Page style={styles.page}>
                <View style={styles.header}>
                    <Image style={styles.logo} src={`file://${logoPath}`} />
                    <View style={styles.headerRight}>
                        <Text style={styles.companyName}>{vendor.companyName}</Text>
                        <Text>{vendor.address.street}</Text>
                        <Text>{`${vendor.address.postalCode} ${vendor.address.city}`}</Text>
                        <Text>{vendor.address.country}</Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <View style={styles.addressBlock}>
                        <Text style={styles.addressTitle}>Bill To</Text>
                        <Text>{customer.companyName}</Text>
                        <Text>{customer.address.street}</Text>
                        <Text>{`${customer.address.postalCode} ${customer.address.city}`}</Text>
                        <Text>{customer.address.country}</Text>
                        {customer.contact?.email && <Text>{customer.contact.email}</Text>}
                        {customer.vatNumber && <Text>VAT: {customer.vatNumber}</Text>}
                    </View>
                    <View style={[styles.addressBlock, styles.invoiceDetails]}>
                        <Text style={{fontSize: 22, fontWeight: 'bold', marginBottom: 10}}>INVOICE</Text>
                        <Text>Invoice #: {invoice.invoiceNumber}</Text>
                        <Text>Invoice Date: {invoice.invoiceDate}</Text>
                        <Text>Service Date: {invoice.serviceDate}</Text>
                    </View>
                </View>

                <View style={styles.table}>
                    <View style={styles.tableHeader}>
                        <Text style={styles.col_pos}>Pos.</Text>
                        <Text style={styles.col_desc}>Description</Text>
                        <Text style={styles.col_qty}>Quantity</Text>
                        <Text style={styles.col_price}>Unit Price</Text>
                        <Text style={styles.col_total}>Total</Text>
                    </View>
                    {lineItems.map(item => (
                        <View style={styles.tableRow} key={item.position}>
                            <Text style={styles.col_pos}>{item.position}</Text>
                            <Text style={styles.col_desc}>{item.description}</Text>
                            <Text style={styles.col_qty}>{item.quantity}</Text>
                            <Text style={styles.col_price}>{`${item.unitPrice.toFixed(2)} ${invoice.currency}`}</Text>
                            <Text style={styles.col_total}>{`${item.totalPrice.toFixed(2)} ${invoice.currency}`}</Text>
                        </View>
                    ))}
                </View>

                <View style={styles.totalsSection}>
                    <View style={styles.totalsTable}>
                        <View style={styles.totalRow}>
                            <Text>Subtotal</Text>
                            <Text>{`${totals.subTotal.toFixed(2)} ${invoice.currency}`}</Text>
                        </View>
                        {invoice.dueTerms.discount.discountAmount > 0 && (
                            <View style={styles.totalRow}>
                                <Text>{`Discount (${invoice.dueTerms.discount.percent}%)`}</Text>
                                <Text>{`-${invoice.dueTerms.discount.discountAmount.toFixed(2)} ${invoice.currency}`}</Text>
                            </View>
                        )}
                        <View style={[styles.totalRow, styles.grandTotal]}>
                            <Text style={styles.totalLabel}>Grand Total</Text>
                            <Text style={styles.totalLabel}>{`${totals.grandTotal.toFixed(2)} ${invoice.currency}`}</Text>
                        </View>
                    </View>
                </View>

                {qrCodeUrl && (
                    <View style={styles.qrCodeSection}>
                        <Image style={styles.qrCode} src={qrCodeUrl} />
                        <View style={styles.qrCodeText}>
                             <Text style={{fontWeight: 'bold', marginBottom: 5}}>Pay with Card</Text>
                             <Text>{paymentCodeInstruction}</Text>
                        </View>
                    </View>
                )}

                <View style={styles.notes}>
                    <Text style={{fontWeight: 'bold', marginBottom: 5}}>Notes</Text>
                    {notes.map((note, index) => (
                        <Text key={index}>{note}</Text>
                    ))}
                </View>

                <View style={styles.footer}>
                    <Text>{`${bankDetails.bankName} | IBAN: ${bankDetails.iban} | SWIFT: ${bankDetails.swift}`}</Text>
                    <Text>Thank you for your business!</Text>
                </View>
            </Page>
        </Document>
    );
}

export default InvoicePDF;
