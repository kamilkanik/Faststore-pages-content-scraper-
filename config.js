import { readFileSync, existsSync } from 'node:fs';

// ---------------------------------------------------------------------------
// .env loader (does not override existing env vars)
// ---------------------------------------------------------------------------
function loadEnvFile(path = '.env') {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, 'utf-8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnvFile();

// ---------------------------------------------------------------------------
// VTEX
// ---------------------------------------------------------------------------
export const API_BASE_URL = `https://${process.env.ACCOUNT_NAME}.myvtex.com/_v/cms/api`;
export const PROJECT_ID = 'faststore';
export const CONTENT_TYPE = 'landingPage';

/** Delay between API requests in ms */
export const REQUEST_DELAY_MS = 50;

/** Minimum text length to include (for sections NOT in SECTION_ALWAYS_EXTRACT) */
export const MIN_TEXT_LENGTH = 15;

/**
 * Only process pages that contain at least one of these section names.
 * If empty, all pages are processed (no filtering).
 */
export const REQUIRED_SECTIONS = [
  // 'ParagraphWithTitle',
];

/**
 * Section names to skip entirely — no text will be extracted from these.
 * Add/remove names as needed.
 */
export const SECTION_BLACKLIST = [
  'BrandSelector',
  'Breadcrumb',
  'HtmlEmbed',
  'ImageBanner',
  'NavigationTabs',
];

/**
 * Section names whose text is always extracted, even if shorter than MIN_TEXT_LENGTH.
 * Useful for titles and headings that may be short but important.
 */
export const SECTION_ALWAYS_EXTRACT = [
  'Title',
  'FeaturedTitle',
  'InLineTitle',
];

/**
 * Object keys whose string values should be considered as text content.
 * Only values under these keys are extracted (prevents picking up CSS classes, hex colors, etc.)
 */
export const TEXT_KEYS = new Set([
  'text',
  'description',
  'label',
  'content',
  'subHeader',
  'tabName',
]);

/**
 * Regex patterns for values to always exclude, even if they sit under a valid TEXT_KEY.
 */
export const VALUE_BLACKLIST_PATTERNS = [
  /^#[0-9A-Fa-f]{3,8}$/,                   // hex colors
  /^https?:\/\//,                           // URLs
  /^(left|right|center|justify)$/i,         // alignment
  /^(H[1-6]|P)\s+\d+px$/,                  // tag sizes like "H2 36px"
  /^_(?:self|blank|parent|top)$/,           // link targets
  /^link-(?:button-)?(?:primary|secondary)/, // button variants
  /^\./,                                    // CSS selectors
  /^[a-z-]+_[a-zA-Z]+__/,                  // CSS module classes
  /^\d+px$/,                                // pixel values
  /^image(?:-only)?$/,                      // media type values
  /^<\s*(?:style|script)/i,                 // inline HTML style/script tags
];

// ---------------------------------------------------------------------------
// Synerise
// ---------------------------------------------------------------------------
export const SYNERISE_API_KEY = process.env.SYNERISE_API_KEY || '';
export const SYNERISE_CATALOG_ID = process.env.SYNERISE_CATALOG_ID || '';
export const SYNERISE_API_BASE_URL = process.env.SYNERISE_API_BASE_URL || 'https://api.azu.synerise.com';
export const SYNERISE_BATCH_SIZE = 100;

export const SYNC_SYNERISE = process.env.SYNC_SYNERISE === 'true' || process.argv.includes('--sync-synerise');
