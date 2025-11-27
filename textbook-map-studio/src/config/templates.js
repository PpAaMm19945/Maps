export const TEMPLATES = {
    'a5-portrait': {
        id: 'a5-portrait',
        name: 'A5 Portrait',
        widthMm: 148,
        heightMm: 210,
        bleedMm: 3,
        marginMm: 15,
        description: 'Standard textbook page size'
    },
    'a5-landscape': {
        id: 'a5-landscape',
        name: 'A5 Landscape',
        widthMm: 210,
        heightMm: 148,
        bleedMm: 3,
        marginMm: 15,
        description: 'Wide format for double-page spreads'
    },
    'a4-portrait': {
        id: 'a4-portrait',
        name: 'A4 Portrait',
        widthMm: 210,
        heightMm: 297,
        bleedMm: 3,
        marginMm: 20,
        description: 'Full page activity sheet'
    },
    'a4-landscape': {
        id: 'a4-landscape',
        name: 'A4 Landscape',
        widthMm: 297,
        heightMm: 210,
        bleedMm: 3,
        marginMm: 20,
        description: 'Large format map'
    }
};

export const DEFAULT_TEMPLATE = 'a5-portrait';
