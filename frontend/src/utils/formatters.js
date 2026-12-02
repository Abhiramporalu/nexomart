export function formatPrice(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: num % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function calculateDiscountPercent(price, discountPrice) {
  const regular = Number(price);
  const discounted = Number(discountPrice);
  if (!discountPrice || Number.isNaN(regular) || Number.isNaN(discounted) || regular <= 0) {
    return 0;
  }
  if (discounted >= regular) return 0;
  return Math.round(((regular - discounted) / regular) * 100);
}

export function truncateText(text, maxLength = 88) {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}...`;
}

const COLOR_HEX_MAP = {
  black: '#111827',
  'midnight black': '#0f172a',
  'obsidian black': '#18181b',
  'jet black': '#111827',
  'matte black': '#1f2937',
  'washed black': '#374151',
  'stealth black': '#111827',
  'all black': '#09090b',
  'graphite black': '#27272a',
  white: '#ffffff',
  'cloud white': '#f8fafc',
  'matte white': '#f1f5f9',
  'warm ivory': '#fef3c7',
  silver: '#cbd5e1',
  'silver mist': '#d1d5db',
  'titanium silver': '#94a3b8',
  'starlight silver': '#e2e8f0',
  'brushed steel': '#9ca3af',
  gray: '#6b7280',
  'space gray': '#4b5563',
  'slate gray': '#64748b',
  'stone gray': '#78716c',
  charcoal: '#334155',
  red: '#dc2626',
  'crimson red': '#dc2626',
  blue: '#2563eb',
  'ocean blue': '#0284c7',
  'navy blue': '#1e3a8a',
  navy: '#1e3a8a',
  'indigo wash': '#3730a3',
  green: '#059669',
  emerald: '#10b981',
  'emerald green': '#059669',
  'forest green': '#166534',
  'olive green': '#4d7c0f',
  sage: '#84a98c',
  'sage green': '#84a98c',
  teal: '#0d9488',
  tan: '#d97706',
  'camel tan': '#c2854c',
  'oatmeal beige': '#e7dcc8',
  terracotta: '#c2593f',
  'coral orange': '#f97316',
  'dusty rose': '#d48c9a',
  lavender: '#a78bfa',
  'silver / brown strap': '#78350f',
  'rose gold / black': '#e11d48',
  'original botanical': '#10b981',
  'natural oak': '#c89d66',
  'walnut brown': '#5c4033',
  'espresso brown': '#4b3621',
  'natural bamboo': '#d6be8a',
  'gold / green lens': '#b45309',
  'silver / blue lens': '#0284c7',
};

export function getColorHex(colorName = '') {
  const key = String(colorName).trim().toLowerCase();
  if (COLOR_HEX_MAP[key]) return COLOR_HEX_MAP[key];
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(key)) return key;
  for (const [known, hex] of Object.entries(COLOR_HEX_MAP)) {
    if (key.includes(known)) return hex;
  }
  return '#64748b';
}

export function readImageFileAsDataUrl(file, maxDimension = 900) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file selected.'));
      return;
    }
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please select a valid image file (PNG, JPG, WebP).'));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      reject(new Error('Image file must be 5 MB or smaller.'));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve(String(reader.result));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(outputType, 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
