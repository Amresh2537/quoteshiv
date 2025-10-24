'use client';
import { pdf, Document, Page, Text, View, Image, StyleSheet } from '@react-pdf/renderer';
import { saveAs } from 'file-saver';

// Create professional styles with smaller fonts and compact spacing
const styles = StyleSheet.create({
  page: {
    flexDirection: 'column',
    backgroundColor: '#FFFFFF',
    padding: 15,
    fontSize: 8,
    fontFamily: 'Helvetica',
    lineHeight: 1.1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
    borderBottom: '1pt solid #2c3e50',
    paddingBottom: 6,
  },
  logoSection: {
    width: '25%',
  },
  logo: {
    width: 80,
    height: 50,
  },
  companyInfo: {
    width: '70%',
    textAlign: 'right',
  },
  companyName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 2,
  },
  companyAddress: {
    fontSize: 7,
    color: '#555',
    lineHeight: 1.1,
  },
  contactInfo: {
    fontSize: 6,
    color: '#666',
    marginTop: 2,
  },
  quotationTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    textAlign: 'center',
    marginVertical: 6,
    textTransform: 'uppercase',
  },
  quotationInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 6,
    fontSize: 7,
  },
  customerDetails: {
    width: '48%',
  },
  quotationMeta: {
    width: '48%',
  },
  sectionTitle: {
    fontSize: 8,
    fontWeight: 'bold',
    backgroundColor: '#f8f9fa',
    padding: '3pt 5pt',
    borderLeft: '2pt solid #2c3e50',
    marginBottom: 4,
  },
  table: {
    width: '100%',
    marginVertical: 6,
    border: '0.5pt solid #ddd',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#2c3e50',
    color: '#FFFFFF',
    fontWeight: 'bold',
    borderBottom: '0.5pt solid #ddd',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottom: '0.5pt solid #ddd',
  },
  tableCell: {
    padding: '3pt',
    borderRight: '0.5pt solid #ddd',
    fontSize: 7,
  },
  tableCellLast: {
    padding: '3pt',
    fontSize: 7,
  },
  col1: { width: '4%', textAlign: 'center' },
  col2: { width: '52%' },
  col3: { width: '8%', textAlign: 'center' },
  col4: { width: '16%', textAlign: 'right' },
  col5: { width: '20%', textAlign: 'right' },
  notesSection: {
    marginVertical: 6,
  },
  highlight: {
    backgroundColor: '#fff3cd',
    padding: '5pt',
    borderLeft: '3pt solid #ffc107',
    marginVertical: 4,
    fontSize: 7,
  },
  termsSection: {
    marginVertical: 6,
  },
  termItem: {
    marginVertical: 2,
    fontSize: 7,
  },
  totalSection: {
    textAlign: 'right',
    marginVertical: 6,
  },
  amountInWords: {
    fontStyle: 'italic',
    marginVertical: 4,
    padding: '5pt',
    backgroundColor: '#f8f9fa',
    border: '0.5pt solid #e9ecef',
    fontSize: 7,
  },
  signatureSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  signatureBox: {
    width: '45%',
    textAlign: 'center',
  },
  signatureLine: {
    borderTop: '0.5pt solid #333',
    marginVertical: '12pt 3pt',
  },
  footer: {
    marginTop: 10,
    paddingTop: 4,
    borderTop: '0.5pt solid #ddd',
    textAlign: 'center',
    fontSize: 6,
    color: '#666',
  },
});

// Helper function to format currency without ₹ symbol
const formatCurrency = (amount) => {
  return parseFloat(amount).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
};

// Quotation Document Component
const QuotationDocument = ({ quotationData, logoUrl }) => {
  const getValidUntilDate = (quoteDate) => {
    const date = new Date(quoteDate);
    date.setDate(date.getDate() + 30);
    return date.toLocaleDateString('en-GB');
  };

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* QUOTATION HEADING AT THE VERY TOP */}
        <Text style={styles.quotationTitle}>QUOTATION</Text>

        {/* Header with Logo - More Compact */}
        <View style={styles.header}>
          <View style={styles.logoSection}>
            {logoUrl ? (
              <Image 
                src={logoUrl} 
                style={styles.logo}
              />
            ) : (
              <View>
                <Text style={styles.companyName}>SHIV INDUSTRIES</Text>
                <Text style={styles.companyAddress}>
                  Plot No. 177, Sanjay Colony{"\n"}
                  23/7 Mathura Road{"\n"}
                  Opp. JCB India Ltd.{"\n"}
                  Ballabgarh Haryana 121004
                </Text>
              </View>
            )}
          </View>
          <View style={styles.companyInfo}>
            {/* Always show company name in header */}
            <Text style={styles.companyName}>SHIV INDUSTRIES</Text>
            <Text style={styles.companyAddress}>
              Plot No. 177, Sanjay Colony, 23/7 Mathura Road{"\n"}
              Opp. JCB India Ltd., Ballabgarh Haryana 121004
            </Text>
            <Text style={styles.contactInfo}>
              Phone: 91-9311742040 | Email: sales@shivkalpa.in{"\n"}
              Website: https://www.shivkalpa.in/
            </Text>
          </View>
        </View>

        {/* Customer and Quotation Details - More Compact */}
        <View style={styles.quotationInfo}>
          <View style={styles.customerDetails}>
            <Text style={styles.sectionTitle}>BILL TO</Text>
            <Text style={{fontWeight: 'bold', marginBottom: 2, fontSize: 7}}>{quotationData.customerName}</Text>
            <Text style={{marginBottom: 2, fontSize: 7}}>{quotationData.customerAddress}</Text>
            {quotationData.customerGST && (
              <Text style={{marginBottom: 1, fontSize: 7}}>GSTIN: {quotationData.customerGST}</Text>
            )}
            {quotationData.customerEmail && (
              <Text style={{marginBottom: 1, fontSize: 7}}>Email: {quotationData.customerEmail}</Text>
            )}
            {quotationData.customerPhone && (
              <Text style={{marginBottom: 1, fontSize: 7}}>Phone: {quotationData.customerPhone}</Text>
            )}
          </View>
          
          <View style={styles.quotationMeta}>
            <Text style={styles.sectionTitle}>QUOTATION DETAILS</Text>
            <Text style={{marginBottom: 1, fontSize: 7}}>Quotation #: {quotationData.quoteNumber}</Text>
            <Text style={{marginBottom: 1, fontSize: 7}}>Date: {quotationData.quoteDate}</Text>
            <Text style={{fontSize: 7}}>Valid Until: {getValidUntilDate(quotationData.quoteDate)}</Text>
          </View>
        </View>

        {/* Items Table - More Compact */}
        <View style={styles.table}>
          {/* Table Header */}
          <View style={styles.tableHeader}>
            <Text style={[styles.tableCell, styles.col1]}>#</Text>
            <Text style={[styles.tableCell, styles.col2]}>ITEM DESCRIPTION</Text>
            <Text style={[styles.tableCell, styles.col3]}>QTY</Text>
            <Text style={[styles.tableCell, styles.col4]}>RATE (INR)</Text>
            <Text style={[styles.tableCellLast, styles.col5]}>AMOUNT (INR)</Text>
          </View>

          {/* Table Rows */}
          {quotationData.items.map((item, index) => (
            <View key={index} style={[styles.tableRow, index % 2 === 0 && {backgroundColor: '#f8f9fa'}]}>
              <Text style={[styles.tableCell, styles.col1]}>{index + 1}</Text>
              <Text style={[styles.tableCell, styles.col2]}>{item.description}</Text>
              <Text style={[styles.tableCell, styles.col3]}>{item.quantity}</Text>
              <Text style={[styles.tableCell, styles.col4]}>{formatCurrency(item.rate)}</Text>
              <Text style={[styles.tableCellLast, styles.col5]}>{formatCurrency(item.amount)}</Text>
            </View>
          ))}

          {/* Totals */}
          <View style={styles.tableRow}>
            <Text style={[styles.tableCell, styles.col1]}></Text>
            <Text style={[styles.tableCell, styles.col2]}></Text>
            <Text style={[styles.tableCell, styles.col3]}></Text>
            <Text style={[styles.tableCell, styles.col4, {fontWeight: 'bold'}]}>Sub Total:</Text>
            <Text style={[styles.tableCellLast, styles.col5, {fontWeight: 'bold'}]}>{formatCurrency(quotationData.subtotal)}</Text>
          </View>

          {parseFloat(quotationData.gstAmount) > 0 && (
            <View style={styles.tableRow}>
              <Text style={[styles.tableCell, styles.col1]}></Text>
              <Text style={[styles.tableCell, styles.col2]}></Text>
              <Text style={[styles.tableCell, styles.col3]}></Text>
              <Text style={[styles.tableCell, styles.col4]}>GST (18%):</Text>
              <Text style={[styles.tableCellLast, styles.col5]}>{formatCurrency(quotationData.gstAmount)}</Text>
            </View>
          )}

          <View style={[styles.tableRow, {backgroundColor: '#e9ecef'}]}>
            <Text style={[styles.tableCell, styles.col1]}></Text>
            <Text style={[styles.tableCell, styles.col2]}></Text>
            <Text style={[styles.tableCell, styles.col3]}></Text>
            <Text style={[styles.tableCell, styles.col4, {fontWeight: 'bold', fontSize: 8}]}>TOTAL:</Text>
            <Text style={[styles.tableCellLast, styles.col5, {fontWeight: 'bold', fontSize: 8}]}>{formatCurrency(quotationData.totalAmount)}</Text>
          </View>
        </View>

        {/* Amount in Words */}
        <View style={styles.amountInWords}>
          <Text style={{fontWeight: 'bold'}}>Total Amount in Words: </Text>
          <Text>Indian Rupees {quotationData.amountInWords}</Text>
        </View>

        {/* Important Notes */}
        <View style={styles.notesSection}>
          <Text style={styles.sectionTitle}>IMPORTANT NOTES</Text>
          <View style={styles.highlight}>
            <Text>
              <Text style={{fontWeight: 'bold'}}>1. </Text>
              A signed approval drawing will be required prior to production. Lead time begins after signed approval.{"\n"}
              <Text style={{fontWeight: 'bold'}}>2. </Text>
              Additional charges may apply for first submission of changes.
            </Text>
          </View>
        </View>

        {/* Terms & Conditions */}
        <View style={styles.termsSection}>
          <Text style={styles.sectionTitle}>TERMS & CONDITIONS</Text>
          <Text style={styles.termItem}><Text style={{fontWeight: 'bold'}}>1. Packing:</Text> 3% extra</Text>
          <Text style={styles.termItem}><Text style={{fontWeight: 'bold'}}>2. Freight:</Text> To your account</Text>
          <Text style={styles.termItem}><Text style={{fontWeight: 'bold'}}>3. GST:</Text> 18% extra</Text>
          <Text style={styles.termItem}><Text style={{fontWeight: 'bold'}}>4. Delivery:</Text> As stated above</Text>
          <Text style={styles.termItem}><Text style={{fontWeight: 'bold'}}>5. Inspection:</Text> At our site</Text>
          <Text style={styles.termItem}><Text style={{fontWeight: 'bold'}}>6. Payment:</Text> 50% advance, balance against PI</Text>
          <Text style={styles.termItem}><Text style={{fontWeight: 'bold'}}>7. Warranty:</Text> 12 months</Text>
          <Text style={styles.termItem}><Text style={{fontWeight: 'bold'}}>8. Validity:</Text> 30 days</Text>
        </View>

        {/* Signature Section */}
        <View style={styles.signatureSection}>
          <View style={styles.signatureBox}>
            <View style={styles.signatureLine} />
            <Text style={{fontSize: 6}}>Customer Signature</Text>
          </View>
          <View style={styles.signatureBox}>
            <View style={styles.signatureLine} />
            <Text style={{fontSize: 6}}>For Shiv Industries</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>Shiv Industries | sales@shivkalpa.in | 91-9311742040</Text>
        </View>
      </Page>
    </Document>
  );
};

// Export the generatePDF function
export const generatePDF = async (quotationData, logoUrl) => {
  try {
    const blob = await pdf(<QuotationDocument quotationData={quotationData} logoUrl={logoUrl} />).toBlob();
    saveAs(blob, `Quotation_${quotationData.quoteNumber}.pdf`);
    return true;
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
};

// Default export
export default generatePDF;