import { SYNC_SYNERISE } from '../config.js';
import { fetchAllLandingPages } from './api-client.js';
import { extractAll } from './extractor.js';
import { saveResults } from './storage.js';
import { syncToSynerise } from './synerise-client.js';

async function main() {
  const startTime = Date.now();

  const rawItems = await fetchAllLandingPages();
  const extracted = extractAll(rawItems);
  await saveResults(extracted);

  if (SYNC_SYNERISE) {
    await syncToSynerise(extracted);
  }

  const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`\nDone in ${elapsed}s`);
}

main().catch((error) => {
  console.error('Scraper failed:', error.message);
  process.exit(1);
});
