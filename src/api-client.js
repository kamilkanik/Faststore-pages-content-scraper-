import { API_BASE_URL, PROJECT_ID, CONTENT_TYPE, REQUEST_DELAY_MS } from '../config.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchPage(page) {
  const url = `${API_BASE_URL}/${PROJECT_ID}/${CONTENT_TYPE}?page=${page}`;

  console.log(`  Fetching page ${page}...`);

  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`API error: ${response.status} ${response.statusText} (page ${page})`);
  }

  return response.json();
}

/**
 * Fetch all landing pages by iterating through pagination.
 * Returns the raw array of items from all pages.
 */
export async function fetchAllLandingPages() {
  const allItems = [];
  let page = 1;
  let hasNextPage = true;
  let totalItems = 0;

  console.log('Starting API fetch...');

  while (hasNextPage) {
    const result = await fetchPage(page);

    totalItems = result.totalItems;
    hasNextPage = result.hasNextPage;

    if (result.data?.length > 0) {
      allItems.push(...result.data);
      console.log(`  Page ${page}: ${result.data.length} items (${allItems.length}/${totalItems} total)`);
    }

    if (hasNextPage) {
      await sleep(REQUEST_DELAY_MS);
    }

    page++;
  }

  console.log(`Fetch complete: ${allItems.length} items from ${page - 1} pages`);
  return allItems;
}
