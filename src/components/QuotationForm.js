'use client';
import { useState } from 'react';
import { convertToWords } from '../utils/numberToWords';
import generatePDF from './PDFGenerator';

export default function QuotationForm() {
  const [formData, setFormData] = useState({
    customerName: '',
    customerAddress: '',
    customerGST: '',
    customerEmail: '',
    customerPhone: '',
    quoteDate: new Date().toISOString().split('T')[0],
    items: [{ description: '', quantity: 1, rate: 0, amount: 0 }]
  });

  const [quoteNumber, setQuoteNumber] = useState('');
  const [message, setMessage] = useState({ text: '', type: '' });
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: '', type: '' }), 5000);
  };

  const calculateItemAmount = (quantity, rate) => {
    return (parseFloat(quantity) || 0) * (parseFloat(rate) || 0);
  };

  const calculateTotals = (items) => {
    const subtotal = items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    const gstAmount = subtotal * 0.18;
    const totalAmount = subtotal + gstAmount;
    
    return {
      subtotal: subtotal.toFixed(2),
      gstAmount: gstAmount.toFixed(2),
      totalAmount: totalAmount.toFixed(2),
      amountInWords: convertToWords(totalAmount)
    };
  };

  const updateFormData = (newItems) => {
    const totals = calculateTotals(newItems);
    setFormData(prev => ({
      ...prev,
      items: newItems,
      ...totals
    }));
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    
    if (field === 'quantity' || field === 'rate') {
      newItems[index].amount = calculateItemAmount(
        field === 'quantity' ? value : newItems[index].quantity,
        field === 'rate' ? value : newItems[index].rate
      );
    }
    
    updateFormData(newItems);
  };

  const addItem = () => {
    const newItems = [...formData.items, { description: '', quantity: 1, rate: 0, amount: 0 }];
    updateFormData(newItems);
  };

  const removeItem = (index) => {
    if (formData.items.length > 1) {
      const newItems = formData.items.filter((_, i) => i !== index);
      updateFormData(newItems);
    }
  };

  const handleLogoUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Check if file is an image
      if (!file.type.startsWith('image/')) {
        showMessage('Please upload an image file', 'error');
        return;
      }

      // Check file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        showMessage('File size should be less than 2MB', 'error');
        return;
      }

      setLogoFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setLogoPreview(e.target.result);
      };
      reader.readAsDataURL(file);
      
      showMessage('Logo uploaded successfully!', 'success');
    }
  };

  const removeLogo = () => {
    setLogoFile(null);
    setLogoPreview('');
    showMessage('Logo removed', 'success');
  };

  const resetForm = () => {
    if (confirm('Are you sure you want to reset the form? All data will be lost.')) {
      setFormData({
        customerName: '',
        customerAddress: '',
        customerGST: '',
        customerEmail: '',
        customerPhone: '',
        quoteDate: new Date().toISOString().split('T')[0],
        items: [{ description: '', quantity: 1, rate: 0, amount: 0 }]
      });
      setQuoteNumber('');
      setLogoFile(null);
      setLogoPreview('');
      showMessage('Form reset successfully!', 'success');
    }
  };

  const saveDraft = () => {
    const newQuoteNumber = `QT-${new Date().toISOString().slice(0,10).replace(/-/g, '')}-${Date.now()}`;
    setQuoteNumber(newQuoteNumber);
    
    // Save to localStorage
    const drafts = JSON.parse(localStorage.getItem('quotationDrafts') || '[]');
    drafts.push({
      ...formData,
      quoteNumber: newQuoteNumber,
      createdAt: new Date().toISOString(),
      logo: logoPreview
    });
    localStorage.setItem('quotationDrafts', JSON.stringify(drafts));
    
    showMessage(`Quotation saved successfully! Quote #: ${newQuoteNumber}`, 'success');
  };

  const handleGeneratePDF = async () => {
    if (!formData.customerName || !formData.customerAddress) {
      showMessage('Please fill in all required fields', 'error');
      return;
    }

    const quotationData = {
      ...formData,
      quoteNumber: quoteNumber || `QT-${new Date().toISOString().slice(0,10).replace(/-/g, '')}-TEMP`
    };

    try {
      await generatePDF(quotationData, logoPreview);
      showMessage('Professional PDF generated successfully!', 'success');
    } catch (error) {
      showMessage('Error generating PDF: ' + error.message, 'error');
    }
  };

  const totals = calculateTotals(formData.items);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-700 py-8">
      <div className="max-w-6xl mx-auto bg-white rounded-2xl shadow-2xl p-8">
        {/* Header */}
        <div className="text-center mb-8 pb-6 border-b-2 border-gray-800">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Shiv Industries</h1>
          <p className="text-xl text-gray-600 font-medium">Professional Quotation Generator</p>
        </div>

        {/* Message */}
        {message.text && (
          <div className={`p-4 mb-6 rounded-lg ${
            message.type === 'success' 
              ? 'bg-green-100 text-green-800 border border-green-200' 
              : 'bg-red-100 text-red-800 border border-red-200'
          }`}>
            {message.text}
          </div>
        )}

        {/* Logo Upload Section */}
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
            <svg className="w-6 h-6 mr-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            Company Logo
          </h2>
          
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <input
              type="file"
              id="logoUpload"
              accept="image/*"
              onChange={handleLogoUpload}
              className="hidden"
            />
            
            {!logoPreview ? (
              <div>
                <svg className="w-12 h-12 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <label htmlFor="logoUpload" className="cursor-pointer">
                  <span className="mt-2 block text-sm font-medium text-gray-900">Upload Company Logo</span>
                  <span className="mt-1 block text-sm text-gray-500">PNG, JPG, GIF up to 2MB</span>
                </label>
                <button
                  onClick={() => document.getElementById('logoUpload').click()}
                  className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  Choose File
                </button>
              </div>
            ) : (
              <div>
                <img src={logoPreview} alt="Logo Preview" className="mx-auto max-h-32 max-w-48 object-contain" />
                <button
                  onClick={removeLogo}
                  className="mt-4 bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
                >
                  Remove Logo
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Customer Details Section */}
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
            <svg className="w-6 h-6 mr-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            Customer Details
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Customer Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.customerName}
                onChange={(e) => handleInputChange('customerName', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter customer name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Quotation Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={formData.quoteDate}
                onChange={(e) => handleInputChange('quoteDate', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Customer Address <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.customerAddress}
              onChange={(e) => handleInputChange('customerAddress', e.target.value)}
              rows="3"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter complete address"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">GST Number</label>
              <input
                type="text"
                value={formData.customerGST}
                onChange={(e) => handleInputChange('customerGST', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter GSTIN"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
              <input
                type="email"
                value={formData.customerEmail}
                onChange={(e) => handleInputChange('customerEmail', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="customer@example.com"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
              <input
                type="tel"
                value={formData.customerPhone}
                onChange={(e) => handleInputChange('customerPhone', e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter phone number"
              />
            </div>
          </div>
        </div>

        {/* Items Section */}
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
            <svg className="w-6 h-6 mr-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            Quotation Items
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full bg-white rounded-lg overflow-hidden shadow-sm mb-4">
              <thead>
                <tr className="bg-gradient-to-r from-gray-800 to-gray-700 text-white">
                  <th className="px-4 py-3 text-left font-bold">ITEM DESCRIPTION</th>
                  <th className="px-4 py-3 text-center font-bold w-32">QTY</th>
                  <th className="px-4 py-3 text-right font-bold w-40">RATE (₹)</th>
                  <th className="px-4 py-3 text-right font-bold w-40">AMOUNT (₹)</th>
                  <th className="px-4 py-3 text-center font-bold w-24">ACTION</th>
                </tr>
              </thead>
              <tbody>
                {formData.items.map((item, index) => (
                  <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <input
                        type="text"
                        value={item.description}
                        onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                        className="w-full border-none focus:ring-0 p-0"
                        placeholder="Enter item description"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                        min="1"
                        step="0.01"
                        className="w-full border-none text-center focus:ring-0 p-0"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        value={item.rate}
                        onChange={(e) => handleItemChange(index, 'rate', e.target.value)}
                        min="0"
                        step="0.01"
                        className="w-full border-none text-right focus:ring-0 p-0"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        value={item.amount.toFixed(2)}
                        readOnly
                        className="w-full border-none text-right bg-gray-100 focus:ring-0 p-0"
                      />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => removeItem(index)}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-lg text-sm font-medium transition-colors"
                        disabled={formData.items.length === 1}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button
            onClick={addItem}
            className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-medium flex items-center transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Item
          </button>

          {/* Totals Section */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-100 border-2 border-blue-200 rounded-2xl p-6 mt-8">
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-right">
                <div className="text-sm text-gray-600 font-medium">Sub Total</div>
                <div className="text-2xl font-bold text-gray-800">₹{parseFloat(totals.subtotal).toLocaleString('en-IN', {minimumFractionDigits: 2})}</div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-600 font-medium">GST (18%)</div>
                <div className="text-xl font-bold text-gray-800">₹{parseFloat(totals.gstAmount).toLocaleString('en-IN', {minimumFractionDigits: 2})}</div>
              </div>
            </div>
            
            <div className="border-t border-blue-300 pt-4">
              <div className="text-right">
                <div className="text-lg text-gray-700 font-semibold mb-2">Grand Total</div>
                <div className="text-4xl font-bold text-green-600 mb-3">
                  ₹{parseFloat(totals.totalAmount).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                </div>
                <div className="italic text-gray-600 text-sm bg-white/80 rounded-lg p-3 border border-blue-200">
                  {totals.amountInWords}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-4 mt-8">
          <button
            onClick={saveDraft}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium flex items-center transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Save Draft
          </button>
          
          <button
            onClick={handleGeneratePDF}
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-medium flex items-center transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Generate PDF
          </button>
          
          <button
            onClick={resetForm}
            className="bg-gray-600 hover:bg-gray-700 text-white px-8 py-3 rounded-lg font-medium flex items-center transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Reset Form
          </button>
        </div>
      </div>
    </div>
  );
}