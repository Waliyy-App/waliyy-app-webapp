// Blog content is intentionally not fetched directly from Notion in the browser.
// A browser-side Notion integration token would be exposed in the public bundle.
// Until a backend blog endpoint is available, return an empty result safely.

export const getDatabase = async () => {
  return [];
};

export const getPageContent = async () => {
  return [];
};