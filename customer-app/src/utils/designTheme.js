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

const BORDER_RADIUS_MAP = {
  none: { px: '0px', smPx: '0px' },
  soft: { px: '8px', smPx: '6px' },
  rounded: { px: '16px', smPx: '10px' },
};

const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{6}|[0-9A-Fa-f]{3})$/;

function normalizeHex(hex, fallback) {
  if (typeof hex !== 'string' || !HEX_COLOR_REGEX.test(hex.trim())) {
    return fallback;
  }
  const trimmed = hex.trim();
  if (trimmed.length === 4) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return trimmed.toUpperCase();
}

function hexToRgba(hex, alpha = 1) {
  const safe = normalizeHex(hex, '#E11D48').slice(1);
  const r = parseInt(safe.slice(0, 2), 16);
  const g = parseInt(safe.slice(2, 4), 16);
  const b = parseInt(safe.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function mixHex(hexA, hexB, amount) {
  const a = normalizeHex(hexA, '#000000').slice(1);
  const b = normalizeHex(hexB, '#000000').slice(1);
  const channel = (i) =>
    Math.round(
      parseInt(a.slice(i, i + 2), 16) * (1 - amount) +
        parseInt(b.slice(i, i + 2), 16) * amount,
    )
      .toString(16)
      .padStart(2, '0');
  return `#${channel(0)}${channel(2)}${channel(4)}`;
}

const VALID_BUTTON_STYLES = new Set(['filled', 'outline', 'pill']);

export function mergeClassicConfig(partial) {
  const fontFamily =
    typeof partial?.typography?.fontFamily === 'string' &&
    partial.typography.fontFamily.trim()
      ? partial.typography.fontFamily.trim()
      : DEFAULT_CLASSIC_CONFIG.typography.fontFamily;
  const borderRadius = BORDER_RADIUS_MAP[partial?.shape?.borderRadius]
    ? partial.shape.borderRadius
    : DEFAULT_CLASSIC_CONFIG.shape.borderRadius;
  const buttonStyle = VALID_BUTTON_STYLES.has(partial?.shape?.buttonStyle)
    ? partial.shape.buttonStyle
    : DEFAULT_CLASSIC_CONFIG.shape.buttonStyle;

  return {
    colors: {
      ...DEFAULT_CLASSIC_CONFIG.colors,
      ...(partial?.colors || {}),
    },
    typography: {
      ...DEFAULT_CLASSIC_CONFIG.typography,
      ...(partial?.typography || {}),
      fontFamily,
    },
    shape: {
      ...DEFAULT_CLASSIC_CONFIG.shape,
      ...(partial?.shape || {}),
      borderRadius,
      buttonStyle,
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
  const radius =
    BORDER_RADIUS_MAP[merged.shape.borderRadius] || BORDER_RADIUS_MAP.soft;
  const isPill = merged.shape.buttonStyle === 'pill';
  const fontStack = `"${merged.typography.fontFamily}", system-ui, -apple-system, sans-serif`;

  return {
    '--qr-primary': merged.colors.primary,
    '--qr-primary-soft': hexToRgba(merged.colors.primary, 0.12),
    '--qr-secondary': merged.colors.secondary,
    '--qr-primary-veil': hexToRgba(merged.colors.primary, 0.78),
    '--qr-secondary-veil': hexToRgba(merged.colors.secondary, 0.55),
    '--qr-surface-veil': hexToRgba(merged.colors.surface, 0.85),
    '--qr-secondary-soft': hexToRgba(merged.colors.secondary, 0.15),
    '--qr-bg': merged.colors.background,
    '--qr-surface-raised': mixHex(merged.colors.background, '#000000', 0.04),
    '--qr-font-display': '"Fraunces", Georgia, serif',
    '--qr-surface': merged.colors.surface,
    '--qr-text': merged.colors.textPrimary,
    '--qr-text-muted': merged.colors.textMuted,
    '--qr-border': hexToRgba(merged.colors.textMuted, 0.18),
    '--qr-font': fontStack,
    '--font-sans': fontStack,
    '--qr-radius': radius.px,
    '--qr-radius-sm': radius.smPx,
    '--qr-btn-radius': isPill ? '9999px' : radius.smPx,
    // Keep Tailwind v4 @theme utilities (bg-primary, text-text-light, ...) synced with the store theme
    '--color-primary': merged.colors.primary,
    '--color-primary-light': mixHex(merged.colors.primary, '#FFFFFF', 0.15),
    '--color-primary-dark': mixHex(merged.colors.primary, '#000000', 0.22),
    '--color-primary-50': hexToRgba(merged.colors.primary, 0.1),
    '--color-primary-100': hexToRgba(merged.colors.primary, 0.2),
    '--color-accent': merged.colors.secondary,
    '--color-accent-light': mixHex(merged.colors.secondary, '#FFFFFF', 0.25),
    '--color-surface': merged.colors.surface,
    '--color-surface-warm': merged.colors.background,
    '--color-surface-cool': merged.colors.background,
    '--color-text': merged.colors.textPrimary,
    '--color-text-secondary': merged.colors.textMuted,
    '--color-text-light': mixHex(merged.colors.textMuted, merged.colors.background, 0.3),
    '--color-border': hexToRgba(merged.colors.textMuted, 0.18),
  };
}

export function getButtonStyleProps(buttonStyle) {
  if (buttonStyle === 'outline') {
    return {
      backgroundColor: 'transparent',
      color: 'var(--qr-primary, var(--color-primary))',
      border: '1.5px solid var(--qr-primary, var(--color-primary))',
      borderRadius: 'var(--qr-btn-radius, 8px)',
    };
  }
  return {
    backgroundColor: 'var(--qr-primary, var(--color-primary))',
    color: '#FFFFFF',
    border: '1.5px solid var(--qr-primary, var(--color-primary))',
    borderRadius: 'var(--qr-btn-radius, 8px)',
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
