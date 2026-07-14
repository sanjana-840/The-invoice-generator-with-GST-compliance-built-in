// Application State
let invoiceData = {
    supplier: {},
    client: {},
    invoice: {},
    items: [],
    isInterState: false
};

let itemCounter = 0;

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    // Populate state dropdowns
    const supplierState = document.getElementById('supplierState');
    const clientState = document.getElementById('clientState');
    
    if (supplierState) populateStateDropdown(supplierState);
    if (clientState) populateStateDropdown(clientState);
    
    // Set default invoice date to today
    const today = new Date().toISOString().split('T')[0];
    const invoiceDateEl = document.getElementById('invoiceDate');
    if (invoiceDateEl) invoiceDateEl.value = today;
    
    // Auto-generate invoice number
    generateInvoiceNumber();
    
    // Add event listeners
    setupEventListeners();
    
    // Add first item by default
    if (document.getElementById('itemsContainer')) {
        addItem();
    }
});

// Setup event listeners
function setupEventListeners() {
    // Supplier GST checkbox
    const supplierGSTCheckbox = document.getElementById('supplierGSTRegistered');
    if (supplierGSTCheckbox) {
        supplierGSTCheckbox.addEventListener('change', function() {
            const gstinGroup = document.getElementById('supplierGSTINGroup');
            gstinGroup.style.display = this.checked ? 'block' : 'none';
            if (!this.checked) {
                document.getElementById('supplierGSTIN').value = '';
            }
        });
    }
    
    // Client GST checkbox
    const clientGSTCheckbox = document.getElementById('clientGSTRegistered');
    if (clientGSTCheckbox) {
        clientGSTCheckbox.addEventListener('change', function() {
            const gstinGroup = document.getElementById('clientGSTINGroup');
            gstinGroup.style.display = this.checked ? 'block' : 'none';
            if (!this.checked) {
                document.getElementById('clientGSTIN').value = '';
            }
        });
    }
    
    // State change listeners
    const supplierState = document.getElementById('supplierState');
    const clientState = document.getElementById('clientState');
    
    if (supplierState) {
        supplierState.addEventListener('change', updatePlaceOfSupply);
    }
    if (clientState) {
        clientState.addEventListener('change', updatePlaceOfSupply);
    }
}

// Generate invoice number
function generateInvoiceNumber() {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 9000) + 1000;
    const invoiceNumber = `INV-${year}-${random}`;
    const invoiceNumberEl = document.getElementById('invoiceNumber');
    if (invoiceNumberEl && !invoiceNumberEl.value) {
        invoiceNumberEl.value = invoiceNumber;
    }
}

// Update place of supply and transaction info
function updatePlaceOfSupply() {
    const supplierStateCode = document.getElementById('supplierState')?.value;
    const clientStateCode = document.getElementById('clientState')?.value;
    
    if (clientStateCode) {
        const placeOfSupply = getStateName(clientStateCode);
        const placeOfSupplyEl = document.getElementById('placeOfSupply');
        if (placeOfSupplyEl) {
            placeOfSupplyEl.value = `${placeOfSupply} (${clientStateCode})`;
        }
    }
    
    if (supplierStateCode && clientStateCode) {
        const transactionTypeInfo = getTransactionType(supplierStateCode, clientStateCode);
        const transactionInfoEl = document.getElementById('transactionInfo');
        const transactionTypeEl = document.getElementById('transactionType');
        const taxTypeEl = document.getElementById('taxType');
        
        if (transactionInfoEl && transactionTypeEl && taxTypeEl) {
            transactionInfoEl.style.display = 'block';
            transactionTypeEl.textContent = `${transactionTypeInfo.type} (${transactionTypeInfo.description})`;
            taxTypeEl.textContent = transactionTypeInfo.taxType;
        }
        
        invoiceData.isInterState = isInterStateTransaction(supplierStateCode, clientStateCode);
    }
}

// Navigation functions
function nextStep(stepNumber) {
    // Validate current step before proceeding
    const currentStep = document.querySelector('.form-step.active');
    const inputs = currentStep.querySelectorAll('input[required], select[required], textarea[required]');
    
    let isValid = true;
    inputs.forEach(input => {
        if (!input.value) {
            isValid = false;
            input.style.borderColor = '#ef4444';
        } else {
            input.style.borderColor = '';
        }
    });
    
    // Additional validation for GSTIN if checked
    if (stepNumber === 2) {
        const supplierGSTRegistered = document.getElementById('supplierGSTRegistered').checked;
        if (supplierGSTRegistered) {
            const gstin = document.getElementById('supplierGSTIN').value;
            const stateCode = document.getElementById('supplierState').value;
            const validation = validateGSTIN(gstin, stateCode);
            if (!validation.valid) {
                alert(validation.message);
                return;
            }
        }
    }
    
    if (stepNumber === 3) {
        const clientGSTRegistered = document.getElementById('clientGSTRegistered').checked;
        if (clientGSTRegistered) {
            const gstin = document.getElementById('clientGSTIN').value;
            const stateCode = document.getElementById('clientState').value;
            const validation = validateGSTIN(gstin, stateCode);
            if (!validation.valid) {
                alert(validation.message);
                return;
            }
        }
        updatePlaceOfSupply();
    }
    
    if (!isValid) {
        alert('Please fill all required fields');
        return;
    }
    
    // Hide current step
    currentStep.classList.remove('active');
    
    // Show next step
    const nextStepEl = document.getElementById(`step${stepNumber}`);
    nextStepEl.classList.add('active');
    
    // Scroll to top
    window.scrollTo(0, 0);
}

function previousStep(stepNumber) {
    // Hide current step
    const currentStep = document.querySelector('.form-step.active');
    currentStep.classList.remove('active');
    
    // Show previous step
    const prevStepEl = document.getElementById(`step${stepNumber}`);
    prevStepEl.classList.add('active');
    
    // Scroll to top
    window.scrollTo(0, 0);
}

// Add item row
function addItem() {
    itemCounter++;
    const container = document.getElementById('itemsContainer');
    
    const itemDiv = document.createElement('div');
    itemDiv.className = 'item-row';
    itemDiv.id = `item-${itemCounter}`;
    
    itemDiv.innerHTML = `
        <div class="item-header">
            <h4>Item #${itemCounter}</h4>
            <button type="button" class="btn-remove" onclick="removeItem(${itemCounter})">✕</button>
        </div>
        <div class="form-row">
            <div class="form-group" style="flex: 2;">
                <label>Description *</label>
                <input type="text" id="desc-${itemCounter}" required>
            </div>
            <div class="form-group">
                <label>HSN/SAC Code</label>
                <input type="text" id="hsn-${itemCounter}">
            </div>
        </div>
        <div class="form-row">
            <div class="form-group">
                <label>Quantity *</label>
                <input type="number" id="qty-${itemCounter}" min="1" value="1" required onchange="calculateItemTotal(${itemCounter})">
            </div>
            <div class="form-group">
                <label>Unit</label>
                <input type="text" id="unit-${itemCounter}" value="Nos" placeholder="Nos/Kg/L">
            </div>
            <div class="form-group">
                <label>Unit Price (₹) *</label>
                <input type="number" id="price-${itemCounter}" min="0" step="0.01" required onchange="calculateItemTotal(${itemCounter})">
            </div>
            <div class="form-group">
                <label>Discount (%)</label>
                <input type="number" id="discount-${itemCounter}" min="0" max="100" value="0" step="0.01" onchange="calculateItemTotal(${itemCounter})">
            </div>
            <div class="form-group">
                <label>GST Rate *</label>
                <select id="gst-${itemCounter}" required onchange="calculateItemTotal(${itemCounter})">
                    <option value="18">18%</option>
                    <option value="12">12%</option>
                </select>
            </div>
            <div class="form-group">
                <label>Total</label>
                <input type="text" id="total-${itemCounter}" readonly class="readonly-field">
            </div>
        </div>
    `;
    
    container.appendChild(itemDiv);
}

// Remove item row
function removeItem(itemId) {
    const itemDiv = document.getElementById(`item-${itemId}`);
    if (itemDiv) {
        itemDiv.remove();
        calculateAllTotals();
    }
}

// Calculate item total
function calculateItemTotal(itemId) {
    const qty = parseFloat(document.getElementById(`qty-${itemId}`)?.value || 0);
    const price = parseFloat(document.getElementById(`price-${itemId}`)?.value || 0);
    const discount = parseFloat(document.getElementById(`discount-${itemId}`)?.value || 0);
    const gstRate = parseFloat(document.getElementById(`gst-${itemId}`)?.value || 18);
    
    const calc = calculateLineItem(qty, price, discount, gstRate, invoiceData.isInterState);
    
    const totalField = document.getElementById(`total-${itemId}`);
    if (totalField) {
        totalField.value = formatCurrency(calc.total);
    }
    
    calculateAllTotals();
}

// Calculate all totals
function calculateAllTotals() {
    const items = [];
    const itemRows = document.querySelectorAll('.item-row');
    
    itemRows.forEach(row => {
        const itemId = row.id.split('-')[1];
        const qty = parseFloat(document.getElementById(`qty-${itemId}`)?.value || 0);
        const price = parseFloat(document.getElementById(`price-${itemId}`)?.value || 0);
        const discount = parseFloat(document.getElementById(`discount-${itemId}`)?.value || 0);
        const gstRate = parseFloat(document.getElementById(`gst-${itemId}`)?.value || 18);
        
        if (qty > 0 && price > 0) {
            items.push({ quantity: qty, unitPrice: price, discount, gstRate });
        }
    });
    
    if (items.length > 0) {
        const totals = calculateInvoiceTotals(items, invoiceData.isInterState);
        
        // Update summary
        document.getElementById('subtotal').textContent = formatCurrency(totals.taxableAmount);
        
        if (invoiceData.isInterState) {
            document.getElementById('igstRow').style.display = 'flex';
            document.getElementById('cgstRow').style.display = 'none';
            document.getElementById('sgstRow').style.display = 'none';
            document.getElementById('igstAmount').textContent = formatCurrency(totals.igst);
        } else {
            document.getElementById('igstRow').style.display = 'none';
            document.getElementById('cgstRow').style.display = 'flex';
            document.getElementById('sgstRow').style.display = 'flex';
            document.getElementById('cgstAmount').textContent = formatCurrency(totals.cgst);
            document.getElementById('sgstAmount').textContent = formatCurrency(totals.sgst);
        }
        
        document.getElementById('totalAmount').textContent = formatCurrency(totals.grandTotal);
        document.getElementById('amountInWords').textContent = numberToWords(totals.grandTotal);
    }
}

// Generate invoice
function generateInvoice() {
    // Collect all data
    invoiceData.supplier = {
        name: document.getElementById('supplierName').value,
        address: document.getElementById('supplierAddress').value,
        state: document.getElementById('supplierState').value,
        stateName: getStateName(document.getElementById('supplierState').value),
        pincode: document.getElementById('supplierPincode').value,
        gstin: document.getElementById('supplierGSTIN').value,
        phone: document.getElementById('supplierPhone').value,
        email: document.getElementById('supplierEmail').value,
        isGSTRegistered: document.getElementById('supplierGSTRegistered').checked
    };
    
    invoiceData.client = {
        name: document.getElementById('clientName').value,
        address: document.getElementById('clientAddress').value,
        state: document.getElementById('clientState').value,
        stateName: getStateName(document.getElementById('clientState').value),
        pincode: document.getElementById('clientPincode').value,
        gstin: document.getElementById('clientGSTIN').value,
        isGSTRegistered: document.getElementById('clientGSTRegistered').checked
    };
    
    invoiceData.invoice = {
        number: document.getElementById('invoiceNumber').value,
        date: document.getElementById('invoiceDate').value,
        dueDate: document.getElementById('dueDate').value,
        placeOfSupply: document.getElementById('placeOfSupply').value
    };
    
    // Collect items
    invoiceData.items = [];
    const itemRows = document.querySelectorAll('.item-row');
    
    if (itemRows.length === 0) {
        alert('Please add at least one item');
        return;
    }
    
    itemRows.forEach(row => {
        const itemId = row.id.split('-')[1];
        const desc = document.getElementById(`desc-${itemId}`)?.value;
        const hsn = document.getElementById(`hsn-${itemId}`)?.value || '';
        const qty = parseFloat(document.getElementById(`qty-${itemId}`)?.value || 0);
        const unit = document.getElementById(`unit-${itemId}`)?.value || 'Nos';
        const price = parseFloat(document.getElementById(`price-${itemId}`)?.value || 0);
        const discount = parseFloat(document.getElementById(`discount-${itemId}`)?.value || 0);
        const gstRate = parseFloat(document.getElementById(`gst-${itemId}`)?.value || 18);
        
        if (desc && qty > 0 && price > 0) {
            const calc = calculateLineItem(qty, price, discount, gstRate, invoiceData.isInterState);
            invoiceData.items.push({
                description: desc,
                hsn: hsn,
                quantity: qty,
                unit: unit,
                unitPrice: price,
                discount: discount,
                gstRate: gstRate,
                taxableAmount: calc.taxableAmount,
                cgst: calc.cgst,
                sgst: calc.sgst,
                igst: calc.igst,
                total: calc.total
            });
        }
    });
    
    if (invoiceData.items.length === 0) {
        alert('Please add at least one valid item');
        return;
    }
    
    // Generate invoice HTML
    renderInvoice();
}

// Render invoice
function renderInvoice() {
    const totals = calculateInvoiceTotals(invoiceData.items, invoiceData.isInterState);
    
    let itemsHTML = '';
    invoiceData.items.forEach((item, index) => {
        itemsHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${item.description}${item.hsn ? `<br><small>HSN: ${item.hsn}</small>` : ''}</td>
                <td>${item.quantity} ${item.unit}</td>
                <td>${formatCurrency(item.unitPrice)}</td>
                <td>${item.discount > 0 ? item.discount + '%' : '-'}</td>
                <td>${formatCurrency(item.taxableAmount)}</td>
                <td>${item.gstRate}%</td>`;
        
        if (invoiceData.isInterState) {
            itemsHTML += `
                <td>${formatCurrency(item.igst)}</td>
                <td>${formatCurrency(item.total)}</td>`;
        } else {
            itemsHTML += `
                <td>${formatCurrency(item.cgst)}</td>
                <td>${formatCurrency(item.sgst)}</td>
                <td>${formatCurrency(item.total)}</td>`;
        }
        
        itemsHTML += `</tr>`;
    });
    
    const taxHeaders = invoiceData.isInterState ? 
        '<th>IGST</th><th>Total</th>' :
        '<th>CGST</th><th>SGST</th><th>Total</th>';
    
    const taxTotalsRow = invoiceData.isInterState ?
        `<td colspan="7" style="text-align: right;"><strong>IGST:</strong></td><td><strong>${formatCurrency(totals.igst)}</strong></td><td></td>` :
        `<td colspan="7" style="text-align: right;"><strong>CGST:</strong></td><td><strong>${formatCurrency(totals.cgst)}</strong></td><td></td>
        </tr><tr>
        <td colspan="7" style="text-align: right;"><strong>SGST:</strong></td><td><strong>${formatCurrency(totals.sgst)}</strong></td><td></td>`;
    
    const invoiceHTML = `
        <div class="invoice-header">
            <h1>TAX INVOICE</h1>
            <div class="invoice-meta">
                <div>
                    <strong>Invoice No:</strong> ${invoiceData.invoice.number}<br>
                    <strong>Date:</strong> ${new Date(invoiceData.invoice.date).toLocaleDateString('en-IN')}
                    ${invoiceData.invoice.dueDate ? `<br><strong>Due Date:</strong> ${new Date(invoiceData.invoice.dueDate).toLocaleDateString('en-IN')}` : ''}
                </div>
            </div>
        </div>
        
        <div class="invoice-parties">
            <div class="party-section">
                <h3>Supplier Details</h3>
                <strong>${invoiceData.supplier.name}</strong><br>
                ${invoiceData.supplier.address}<br>
                ${invoiceData.supplier.stateName}${invoiceData.supplier.pincode ? ` - ${invoiceData.supplier.pincode}` : ''}<br>
                ${invoiceData.supplier.isGSTRegistered ? `<strong>GSTIN:</strong> ${invoiceData.supplier.gstin}<br>` : ''}
                ${invoiceData.supplier.phone ? `<strong>Phone:</strong> ${invoiceData.supplier.phone}<br>` : ''}
                ${invoiceData.supplier.email ? `<strong>Email:</strong> ${invoiceData.supplier.email}` : ''}
            </div>
            <div class="party-section">
                <h3>Bill To</h3>
                <strong>${invoiceData.client.name}</strong><br>
                ${invoiceData.client.address}<br>
                ${invoiceData.client.stateName}${invoiceData.client.pincode ? ` - ${invoiceData.client.pincode}` : ''}<br>
                ${invoiceData.client.isGSTRegistered ? `<strong>GSTIN:</strong> ${invoiceData.client.gstin}<br>` : ''}
                <strong>Place of Supply:</strong> ${invoiceData.invoice.placeOfSupply}
            </div>
        </div>
        
        <table class="invoice-table">
            <thead>
                <tr>
                    <th>#</th>
                    <th>Description</th>
                    <th>Qty</th>
                    <th>Unit Price</th>
                    <th>Discount</th>
                    <th>Taxable Amt</th>
                    <th>GST Rate</th>
                    ${taxHeaders}
                </tr>
            </thead>
            <tbody>
                ${itemsHTML}
            </tbody>
            <tfoot>
                <tr>
                    <td colspan="7" style="text-align: right;"><strong>Subtotal:</strong></td>
                    <td><strong>${formatCurrency(totals.taxableAmount)}</strong></td>
                    <td></td>
                </tr>
                <tr>
                    ${taxTotalsRow}
                </tr>
                <tr class="grand-total">
                    <td colspan="7" style="text-align: right;"><strong>Grand Total:</strong></td>
                    <td colspan="2"><strong>${formatCurrency(totals.grandTotal)}</strong></td>
                </tr>
            </tfoot>
        </table>
        
        <div class="amount-words">
            <strong>Amount in Words:</strong> ${numberToWords(totals.grandTotal)}
        </div>
        
        <div class="invoice-footer">
            <p><small>This is a computer-generated invoice and requires no signature.</small></p>
            <div class="signature-section">
                <p>For ${invoiceData.supplier.name}</p>
                <br><br>
                <p>Authorized Signatory</p>
            </div>
        </div>
    `;
    
    document.getElementById('invoiceDocument').innerHTML = invoiceHTML;
    document.getElementById('invoicePreview').style.display = 'block';
    
    // Scroll to preview
    document.getElementById('invoicePreview').scrollIntoView({ behavior: 'smooth' });
}

// Print invoice
function printInvoice() {
    window.print();
}
