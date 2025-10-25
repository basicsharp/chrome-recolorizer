/**
 * Background Service Worker - Recolorizer
 * Handles extension lifecycle and storage initialization
 */

// Initialize default settings on extension install
chrome.runtime.onInstalled.addListener(async () => {
  const result = await chrome.storage.sync.get(['globalEnabled', 'domainSettings']);

  if (result.globalEnabled === undefined) {
    await chrome.storage.sync.set({ globalEnabled: true });
  }

  if (!result.domainSettings) {
    await chrome.storage.sync.set({ domainSettings: {} });
  }
});

// Log for debugging
console.log('Recolorizer background service worker initialized');
