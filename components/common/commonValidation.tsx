

//...........Set Focus on Element by ID............
export const setFocus = (id: string) => {
    if (typeof window === 'undefined') return;

    const el = document.getElementById(id) as HTMLElement | null;
    if (!el) return;

    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.focus();
};


//...........Mobile Number Validation............
export const checkMobileValidation = (value: string): string => {
    // remove non-digits
    const digitsOnly = value.replace(/\D/g, '');

    // max 10 digits
    const trimmed = digitsOnly.slice(0, 10);

    // allow empty
    if (trimmed === '') return '';

    // must start with 6–9
    if (!/^[6-9]/.test(trimmed)) return '';

    return trimmed;
};

// ...........Pin Code Validation............
export const checkPinValidation = (value: string): string => {
    // remove non-digits
    const digitsOnly = value.replace(/\D/g, '');
    // max 6 digits
    const trimmed = digitsOnly.slice(0, 6);
    return trimmed;
};

// ...........AAdhar Validation............
export const checkAadharValidation = (value: string): string => {
    // remove non-digits
    const digitsOnly = value.replace(/\D/g, '');
    // max 12 digits
    const trimmed = digitsOnly.slice(0, 12);
    return trimmed;
};

// ...........PAN Validation............
export const validatePAN = (pan: string): boolean => {
    if (!pan) return false;

    const value = pan.trim().toUpperCase();

    // Masked PAN → only length check
    if (value.includes('X')) {
        return value.length === 10;
    }

    // Unmasked PAN → strict validation
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
    return panRegex.test(value);
};