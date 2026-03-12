/**
 * Local test: run extractor against example_response.json to verify output.
 */
import { readFile } from 'node:fs/promises';
import { extractAll } from './src/extractor.js';

const raw = JSON.parse(await readFile('./example_response.json', 'utf-8'));

console.log(`Items in example: ${raw.data.length}`);
console.log(`hasNextPage: ${raw.hasNextPage}, totalItems: ${raw.totalItems}\n`);

const extracted = extractAll(raw.data);

for (const page of extracted) {
  console.log(`--- ${page.slug} (${page.name}) ---`);
  console.log(`  SEO: title="${page.seoTitle}" desc="${page.seoDescription}"`);
  console.log(`  Content entries: ${page.content.length}`);
  for (const text of page.content.slice(0, 5)) {
    const preview = text.length > 100 ? text.slice(0, 100) + '...' : text;
    console.log(`    • ${preview}`);
  }
  if (page.content.length > 5) {
    console.log(`    ... and ${page.content.length - 5} more`);
  }
  console.log();
}
