// GST Calculation Engine

// Available GST rates (18% and 12% only)
const GST_RATES = [18, 12];

// Calculate GST based on transaction type
function calculateGST(taxableAmount, gstRate, isInterState) {
    const result = {
        taxableAmount: taxableAmount,
        gstRate: gstRate,
        cgst: 0,
        sgst: 0,
        igst: 0,
        totalTax: 0,
        totalAmount: 0
    };

    if (isInterState) {
        // Inter-state: Apply IGST
        result.igst = (taxableAmount * gstRate) / 100;
        result.totalTax = result.igst;
    } else {
        // Intra-state: Apply CGST + SGST (each is half of total GST)
        const halfRate = gstRate / 2;
        result.cgst = (taxableAmount * halfRate) / 100;
        result.sgst = (taxableAmount * halfRate) / 100;
        result.totalTax = result.cgst + result.sgst;
    }

    result.totalAmount = taxableAmount + result.totalTax;
    
    return result;
}

// Determine if transaction is inter-state
function isInterStateTransaction(supplierStateCode, clientStateCode) {
    return supplierStateCode !== clientStateCode;
}

// Get transaction type description
function getTransactionType(supplierStateCode, clientStateCode) {
    if (isInterStateTransaction(supplierStateCode, clientStateCode)) {
        return {
            type: 'Inter-State',
            description: `${getStateName(supplierStateCode)} → ${getStateName(clientStateCode)}`,
            taxType: 'IGST'
        };
    } else {
        return {
            type: 'Intra-State',
            description: `Within ${getStateName(supplierStateCode)}`,
            taxType: 'CGST + SGST'
        };
    }
}

// Calculate line item total
function calculateLineItem(quantity, unitPrice, discount, gstRate, isInterState) {
    const subtotal = quantity * unitPrice;
    const discountAmount = (subtotal * discount) / 100;
    const taxableAmount = subtotal - discountAmount;
    
    const gstCalc = calculateGST(taxableAmount, gstRate, isInterState);
    
    return {
        subtotal: subtotal,
        discountAmount: discountAmount,
        taxableAmount: taxableAmount,
        cgst: gstCalc.cgst,
        sgst: gstCalc.sgst,
        igst: gstCalc.igst,
        totalTax: gstCalc.totalTax,
        total: gstCalc.totalAmount
    };
}

// Calculate invoice totals from all line items
function calculateInvoiceTotals(items, isInterState) {
    const totals = {
        subtotal: 0,
        totalDiscount: 0,
        taxableAmount: 0,
        cgst: 0,
        sgst: 0,
        igst: 0,
        totalTax: 0,
        grandTotal: 0
    };

    items.forEach(item => {
        const calc = calculateLineItem(
            item.quantity,
            item.unitPrice,
            item.discount || 0,
            item.gstRate,
            isInterState
        );

        totals.subtotal += calc.subtotal;
        totals.totalDiscount += calc.discountAmount;
        totals.taxableAmount += calc.taxableAmount;
        totals.cgst += calc.cgst;
        totals.sgst += calc.sgst;
        totals.igst += calc.igst;
        totals.totalTax += calc.totalTax;
        totals.grandTotal += calc.total;
    });

    return totals;
}

// Convert number to words (Indian numbering system)
function numberToWords(num) {
    if (num === 0) return 'Zero Rupees Only';
    
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    
    function convertLessThanThousand(n) {
        if (n === 0) return '';
        
        if (n < 10) return ones[n];
        if (n < 20) return teens[n - 10];
        if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? ' ' + ones[n % 10] : '');
        
        return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 ? ' and ' + convertLessThanThousand(n % 100) : '');
    }
    
    // Split into rupees and paise
    const rupees = Math.floor(num);
    const paise = Math.round((num - rupees) * 100);
    
    let result = '';
    
    if (rupees === 0) {
        result = 'Zero Rupees';
    } else {
        const crore = Math.floor(rupees / 10000000);
        const lakh = Math.floor((rupees % 10000000) / 100000);
        const thousand = Math.floor((rupees % 100000) / 1000);
        const remainder = rupees % 1000;
        
        if (crore > 0) result += convertLessThanThousand(crore) + ' Crore ';
        if (lakh > 0) result += convertLessThanThousand(lakh) + ' Lakh ';
        if (thousand > 0) result += convertLessThanThousand(thousand) + ' Thousand ';
        if (remainder > 0) result += convertLessThanThousand(remainder);
        
        result = result.trim() + ' Rupees';
    }
    
    if (paise > 0) {
        result += ' and ' + convertLessThanThousand(paise) + ' Paise';
    }
    
    return result + ' Only';
}

// Format currency
function formatCurrency(amount) {
    return '₹' + amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// Round to 2 decimal places
function roundToTwo(num) {
    return Math.round(num * 100) / 100;
}
