export const DEFAULT_CLASSIC_CONFIG = {
  colors: {
    primary: '#E11D48',
    secondary: '#FB7185',
    background: '#FAF8F5',
    surface: '#FFFFFF',
    textPrimary: '#1E293B',
    textMuted: '#64748B',
  },
  typography: {
    fontFamily: 'Inter',
  },
  shape: {
    borderRadius: 'soft',
    buttonStyle: 'filled',
  },
  layout: {
    showBanner: true,
    showLogo: true,
    itemViewMode: 'list',
    showDietaryBadges: true,
    showDescriptions: true,
  },
  branding: {
    logoUrl: '',
    backgroundImageUrl: '',
  },
};

// Uploaded assets are served by the API host under /uploads (also exposed at /api/uploads).
export function resolveAssetUrl(url) {
  if (!url) return '';
  if (/^(https?:|data:|blob:)/.test(url)) return url;
  return `${import.meta.env.VITE_API_URL || '/api'}${url}`;
}

export const THEME_CATALOG = [
  {
    id: 'classic',
    name: 'Classic',
    description: 'Clean card-based layout, sticky category tabs, crisp typography.',
    locked: false,
  },
  {
    id: 'artisan',
    name: 'Artisan',
    description:
      'Warm café style: cover photo, overlapping brand card, serif headings and photo-led dishes.',
    locked: false,
    badge: 'New',
    // Applied when the theme is picked so it starts with its intended look.
    palette: {
      colors: {
        primary: '#B4532A',
        secondary: '#D98A00',
        background: '#FAF6EF',
        surface: '#FFFFFF',
        textPrimary: '#2A2019',
        textMuted: '#7D766F',
      },
      shape: { borderRadius: 'rounded' },
    },
  },
  {
    id: 'roastery',
    name: 'Roastery',
    description:
      'Bold neo-brutalist café style: ink borders, offset shadows, marquee ticker and display headings.',
    locked: false,
    badge: 'New',
    // Applied when the theme is picked so it starts with its intended Ember & Oak look.
    palette: {
      colors: {
        primary: '#C2410C',
        secondary: '#E3D0AE',
        background: '#EFE7DA',
        surface: '#FFFFFF',
        textPrimary: '#1C1917',
        textMuted: '#706B65',
      },
      shape: { borderRadius: 'soft', buttonStyle: 'filled' },
    },
  },
  {
    id: 'noir',
    name: 'Noir',
    description:
      'Dark and cinematic: full-width dish posters on obsidian black with champagne gold details.',
    locked: false,
    badge: 'New',
    palette: {
      colors: {
        primary: '#C8A45C',
        secondary: '#1F1F1C',
        background: '#0C0C0B',
        surface: '#151513',
        textPrimary: '#F3EEE3',
        textMuted: '#97948D',
      },
      shape: { borderRadius: 'soft', buttonStyle: 'outline' },
    },
  },
  {
    id: 'sundae',
    name: 'Sundae',
    description:
      'Playful dessert-parlor style: pastel berry cream, rounded typography, halo avatar and pill chips.',
    locked: false,
    badge: 'New',
    palette: {
      colors: {
        primary: '#DB2777',
        secondary: '#FBCFE8',
        background: '#FFF7FA',
        surface: '#FFFFFF',
        textPrimary: '#3B1224',
        textMuted: '#8C5A6E',
      },
      shape: { borderRadius: 'rounded', buttonStyle: 'pill' },
    },
  },
  {
    id: 'speakeasy',
    name: 'Speakeasy',
    description:
      '1920s Art-Deco lounge: velvet emerald ground, antique brass rules, Cinzel type and framed cards.',
    locked: false,
    badge: 'New',
    palette: {
      colors: {
        primary: '#D4A359',
        secondary: '#132B24',
        background: '#0E1B17',
        surface: '#142620',
        textPrimary: '#F4ECD8',
        textMuted: '#A3B1AA',
      },
      shape: { borderRadius: 'none', buttonStyle: 'outline' },
    },
  },
  {
    id: 'modern',
    name: 'Modern',
    description: 'Bold editorial hero with full-bleed visuals and floating cards.',
    locked: true,
    badge: 'Coming Soon',
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Ultra-clean typographic menu with hairline dividers.',
    locked: true,
    badge: 'Coming Soon',
  },
];

export const FONT_OPTIONS = [
  { value: 'Inter', label: 'Inter' },
  { value: 'Poppins', label: 'Poppins' },
  { value: 'Roboto', label: 'Roboto' },
  { value: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans' },
];

export const BORDER_RADIUS_OPTIONS = [
  { value: 'none', label: 'None', subtitle: '0px', px: '0px', smPx: '0px' },
  { value: 'soft', label: 'Soft', subtitle: '8px', px: '8px', smPx: '6px' },
  { value: 'rounded', label: 'Rounded', subtitle: '16px', px: '16px', smPx: '10px' },
];

export const BUTTON_STYLE_OPTIONS = [
  { value: 'filled', label: 'Filled' },
  { value: 'outline', label: 'Outline' },
  { value: 'pill', label: 'Pill' },
];

export const COLOR_FIELDS = [
  { key: 'primary', label: 'Primary Brand Color' },
  { key: 'secondary', label: 'Secondary / Accent Color' },
  { key: 'background', label: 'Background Color' },
  { key: 'surface', label: 'Card Surface Color' },
  { key: 'textPrimary', label: 'Text Primary Color' },
  { key: 'textMuted', label: 'Text Muted Color' },
];

export const COLOR_PRESETS = [
  { name: 'Rose Classic', primary: '#E11D48', secondary: '#FB7185' },
  { name: 'QRserv Green', primary: '#187932', secondary: '#FF6B35' },
  { name: 'Royal Indigo', primary: '#4F46E5', secondary: '#818CF8' },
  { name: 'Amber Bistro', primary: '#D97706', secondary: '#F59E0B' },
  { name: 'Espresso', primary: '#78350F', secondary: '#B45309' },
];

export const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/;

export function isValidHexColor(value) {
  return typeof value === 'string' && HEX_COLOR_REGEX.test(value.trim());
}

export function normalizeHexInput(value, fallback) {
  if (!isValidHexColor(value)) return fallback;
  const trimmed = value.trim();
  if (trimmed.length === 4) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return trimmed.toUpperCase();
}

export function hexToRgba(hex, alpha = 1) {
  const safe = normalizeHexInput(hex, '#E11D48').slice(1);
  const r = parseInt(safe.slice(0, 2), 16);
  const g = parseInt(safe.slice(2, 4), 16);
  const b = parseInt(safe.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function mixWithBlack(hex, amount) {
  const safe = normalizeHexInput(hex, '#FAF8F5').slice(1);
  const channel = (i) =>
    Math.round(parseInt(safe.slice(i, i + 2), 16) * (1 - amount))
      .toString(16)
      .padStart(2, '0');
  return `#${channel(0)}${channel(2)}${channel(4)}`;
}

export function mergeClassicConfig(partial) {
  return {
    colors: {
      ...DEFAULT_CLASSIC_CONFIG.colors,
      ...(partial?.colors || {}),
    },
    typography: {
      ...DEFAULT_CLASSIC_CONFIG.typography,
      ...(partial?.typography || {}),
    },
    shape: {
      ...DEFAULT_CLASSIC_CONFIG.shape,
      ...(partial?.shape || {}),
    },
    layout: {
      ...DEFAULT_CLASSIC_CONFIG.layout,
      ...(partial?.layout || {}),
    },
    branding: {
      ...DEFAULT_CLASSIC_CONFIG.branding,
      ...(partial?.branding || {}),
    },
  };
}

export function buildClassicCssVars(config) {
  const merged = mergeClassicConfig(config);
  const radiusOpt =
    BORDER_RADIUS_OPTIONS.find((r) => r.value === merged.shape.borderRadius) ||
    BORDER_RADIUS_OPTIONS[1];
  const isPill = merged.shape.buttonStyle === 'pill';

  return {
    '--qr-primary': merged.colors.primary,
    '--qr-primary-soft': hexToRgba(merged.colors.primary, 0.12),
    '--qr-secondary': merged.colors.secondary,
    '--qr-primary-veil': hexToRgba(merged.colors.primary, 0.78),
    '--qr-secondary-veil': hexToRgba(merged.colors.secondary, 0.55),
    '--qr-surface-veil': hexToRgba(merged.colors.surface, 0.85),
    '--qr-secondary-soft': hexToRgba(merged.colors.secondary, 0.15),
    '--qr-bg': merged.colors.background,
    '--qr-surface-raised': mixWithBlack(merged.colors.background, 0.04),
    '--qr-font-display': '"Fraunces", Georgia, serif',
    '--qr-surface': merged.colors.surface,
    '--qr-text': merged.colors.textPrimary,
    '--qr-text-muted': merged.colors.textMuted,
    '--qr-border': hexToRgba(merged.colors.textMuted, 0.18),
    '--qr-font': `"${merged.typography.fontFamily}", system-ui, -apple-system, sans-serif`,
    '--qr-radius': radiusOpt.px,
    '--qr-radius-sm': radiusOpt.smPx,
    '--qr-btn-radius': isPill ? '9999px' : radiusOpt.smPx,
  };
}

// Header background style: the uploaded image under a brand/surface tint so text stays readable.
export function buildHeaderBackground(backgroundSrc, bannerStyle) {
  const isBanner = bannerStyle === 'banner';
  if (!backgroundSrc) {
    return isBanner
      ? { backgroundImage: 'linear-gradient(135deg, var(--qr-primary) 0%, var(--qr-secondary) 100%)' }
      : {};
  }
  const tint = isBanner
    ? 'linear-gradient(135deg, var(--qr-primary-veil) 0%, var(--qr-secondary-veil) 100%)'
    : 'linear-gradient(var(--qr-surface-veil), var(--qr-surface-veil))';
  return {
    backgroundImage: `${tint}, url("${backgroundSrc}")`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
  };
}
