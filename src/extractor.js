import {
  MIN_TEXT_LENGTH,
  REQUIRED_SECTIONS,
  SECTION_BLACKLIST,
  SECTION_ALWAYS_EXTRACT,
  TEXT_KEYS,
  VALUE_BLACKLIST_PATTERNS,
} from '../config.js';
import { isDraftJs, parseDraftJs } from './draftjs-parser.js';

function isBlacklistedValue(value) {
  return VALUE_BLACKLIST_PATTERNS.some((pattern) => pattern.test(value));
}

/**
 * Recursively walk a section's `data` object and collect all meaningful text strings.
 * Only values whose parent key is in TEXT_KEYS are considered.
 */
function extractTextsFromData(data, minLength) {
  const texts = [];

  function walk(obj, parentKey) {
    if (obj === null || obj === undefined) return;

    if (typeof obj === 'string') {
      if (!TEXT_KEYS.has(parentKey)) return;

      if (isDraftJs(obj)) {
        const parsed = parseDraftJs(obj);
        if (parsed && parsed.length >= minLength) {
          texts.push(parsed);
        }
        return;
      }

      const trimmed = obj.trim();
      if (trimmed.length < minLength) return;
      if (isBlacklistedValue(trimmed)) return;

      texts.push(trimmed);
      return;
    }

    if (Array.isArray(obj)) {
      for (const item of obj) {
        walk(item, parentKey);
      }
      return;
    }

    if (typeof obj === 'object') {
      for (const [key, value] of Object.entries(obj)) {
        walk(value, key);
      }
    }
  }

  walk(data, null);
  return texts;
}

/**
 * Extract cleaned data from a single landing page item.
 */
function extractPageData(item) {
  const seo = item.settings?.seo || {};
  const content = [];

  for (const section of item.sections || []) {
    if (SECTION_BLACKLIST.includes(section.name)) continue;

    const alwaysExtract = SECTION_ALWAYS_EXTRACT.includes(section.name);
    const minLength = alwaysExtract ? 1 : MIN_TEXT_LENGTH;

    const texts = extractTextsFromData(section.data, minLength);
    content.push(...texts);
  }

  const uniqueContent = [...new Set(content)];

  return {
    id: item.id,
    name: item.name,
    slug: seo.slug || null,
    seoTitle: seo.title || null,
    seoDescription: seo.description || null,
    content: uniqueContent,
  };
}

/**
 * Check if a page contains at least one of the required sections.
 */
function hasRequiredSection(item) {
  if (REQUIRED_SECTIONS.length === 0) return true;

  const sectionNames = (item.sections || []).map((s) => s.name);
  return REQUIRED_SECTIONS.some((name) => sectionNames.includes(name));
}

/**
 * Filter published items and extract data from each.
 */
export function extractAll(items) {
  const published = items.filter((item) => item.status === 'published');
  const withRequired = published.filter(hasRequiredSection);

  console.log(
    `Filtering: ${published.length} published, ${withRequired.length} with required sections (out of ${items.length} total)`,
  );

  return withRequired.map(extractPageData);
}
