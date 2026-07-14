// Indian State and UT Codes as per GST
const STATE_CODES = {
    '01': 'Jammu & Kashmir',
    '02': 'Himachal Pradesh',
    '03': 'Punjab',
    '04': 'Chandigarh',
    '05': 'Uttarakhand',
    '06': 'Haryana',
    '07': 'Delhi',
    '08': 'Rajasthan',
    '09': 'Uttar Pradesh',
    '10': 'Bihar',
    '11': 'Sikkim',
    '12': 'Arunachal Pradesh',
    '13': 'Nagaland',
    '14': 'Manipur',
    '15': 'Mizoram',
    '16': 'Tripura',
    '17': 'Meghalaya',
    '18': 'Assam',
    '19': 'West Bengal',
    '20': 'Jharkhand',
    '21': 'Odisha',
    '22': 'Chhattisgarh',
    '23': 'Madhya Pradesh',
    '24': 'Gujarat',
    '26': 'Dadra & Nagar Haveli and Daman & Diu',
    '27': 'Maharashtra',
    '29': 'Karnataka',
    '30': 'Goa',
    '31': 'Lakshadweep',
    '32': 'Kerala',
    '33': 'Tamil Nadu',
    '34': 'Puducherry',
    '35': 'Andaman & Nicobar Islands',
    '36': 'Telangana',
    '37': 'Andhra Pradesh',
    '38': 'Ladakh',
    '97': 'Other Territory',
    '99': 'Centre Jurisdiction'
};

// Get state name from code
function getStateName(code) {
    return STATE_CODES[code] || '';
}

// Get state code from name
function getStateCode(name) {
    for (const [code, stateName] of Object.entries(STATE_CODES)) {
        if (stateName === name) {
            return code;
        }
    }
    return '';
}

// Populate state dropdown
function populateStateDropdown(selectElement) {
    // Clear existing options
    selectElement.innerHTML = '<option value="">Select State/UT</option>';
    
    // Add all states
    for (const [code, name] of Object.entries(STATE_CODES)) {
        const option = document.createElement('option');
        option.value = code;
        option.textContent = `${name} (${code})`;
        selectElement.appendChild(option);
    }
}

// Validate GSTIN format
function validateGSTIN(gstin, stateCode) {
    if (!gstin || gstin.length !== 15) {
        return { valid: false, message: 'GSTIN must be 15 characters' };
    }
    
    // Check if state code matches
    const gstinStateCode = gstin.substring(0, 2);
    if (gstinStateCode !== stateCode) {
        return { 
            valid: false, 
            message: `GSTIN state code (${gstinStateCode}) must match selected state (${stateCode})` 
        };
    }
    
    // Basic format check: 2 digits + 10 alphanumeric (PAN) + 1 digit + 1 'Z' + 1 alphanumeric
    const gstinPattern = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    if (!gstinPattern.test(gstin)) {
        return { valid: false, message: 'Invalid GSTIN format' };
    }
    
    return { valid: true, message: 'Valid GSTIN' };
}
