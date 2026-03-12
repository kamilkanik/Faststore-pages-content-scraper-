/**
 * Check if a string looks like DraftJS JSON.
 */
export function isDraftJs(value) {
  return typeof value === 'string' && value.startsWith('{"blocks":[');
}

/**
 * Parse a DraftJS JSON string into plain text.
 *
 * DraftJS format:
 *   {"blocks":[{"key":"...","text":"actual text","type":"unstyled",...}],"entityMap":{}}
 *
 * List items get a bullet prefix (•).
 * Empty blocks are dropped.
 * Returns null if parsing fails or produces no text.
 */
export function parseDraftJs(jsonString) {
  try {
    const parsed = JSON.parse(jsonString);

    if (!Array.isArray(parsed.blocks)) {
      return null;
    }

    const lines = parsed.blocks
      .map((block) => {
        const text = (block.text || '').trim();
        if (!text) return null;

        if (block.type === 'unordered-list-item') return `• ${text}`;
        if (block.type === 'ordered-list-item') return `• ${text}`;

        return text;
      })
      .filter(Boolean);

    return lines.length > 0 ? lines.join('\n') : null;
  } catch {
    return null;
  }
}
