/**
 * Content Script - Recolorizer
 * Removes or adjusts grayscale/desaturation CSS filters on web pages
 */

// Make this file a module
export {};

interface SaturationConfig {
  enabled: boolean;
  saturation: number; // 0-100
}

const RECOLORIZER_STYLE_ID = 'recolorizer-override-style';

/**
 * Creates or updates the filter override style
 */
function applyFilterOverride(saturation: number): void {
  let styleElement = document.getElementById(RECOLORIZER_STYLE_ID) as HTMLStyleElement;

  if (!styleElement) {
    styleElement = document.createElement('style');
    styleElement.id = RECOLORIZER_STYLE_ID;
    document.head.appendChild(styleElement);
  }

  if (saturation === 100) {
    // Remove grayscale/desaturation filters entirely
    styleElement.textContent = `
      * {
        filter: none !important;
        -webkit-filter: none !important;
      }
      html {
        filter: saturate(1) !important;
        -webkit-filter: saturate(1) !important;
      }
    `;
  } else {
    // Apply custom saturation level
    const saturationValue = saturation / 100;
    styleElement.textContent = `
      html {
        filter: saturate(${saturationValue}) !important;
        -webkit-filter: saturate(${saturationValue}) !important;
      }
    `;
  }
}

/**
 * Removes the filter override
 */
function removeFilterOverride(): void {
  const styleElement = document.getElementById(RECOLORIZER_STYLE_ID);
  if (styleElement) {
    styleElement.remove();
  }
}

/**
 * Gets the current domain
 */
function getCurrentDomain(): string {
  return window.location.hostname;
}

/**
 * Loads and applies settings for the current domain
 */
async function loadAndApplySettings(): Promise<void> {
  const domain = getCurrentDomain();
  const result = await chrome.storage.sync.get(['domainSettings', 'globalEnabled']);

  const domainSettings = result.domainSettings || {};
  const globalEnabled = result.globalEnabled !== false; // Default to true

  if (!globalEnabled) {
    removeFilterOverride();
    return;
  }

  const config: SaturationConfig = domainSettings[domain] || { enabled: true, saturation: 100 };

  if (config.enabled) {
    applyFilterOverride(config.saturation);
  } else {
    removeFilterOverride();
  }
}

/**
 * Handles messages from popup or background script
 */
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'updateSettings') {
    loadAndApplySettings().then(() => {
      sendResponse({ success: true });
    });
    return true; // Keep message channel open for async response
  }

  if (message.type === 'showOriginal') {
    // Temporarily remove filter to show original page
    removeFilterOverride();
    sendResponse({ success: true });
    return true;
  }

  if (message.type === 'getSettings') {
    const domain = getCurrentDomain();
    chrome.storage.sync.get(['domainSettings', 'globalEnabled']).then((result) => {
      const domainSettings = result.domainSettings || {};
      const config = domainSettings[domain] || { enabled: true, saturation: 100 };
      sendResponse({ domain, config });
    });
    return true;
  }
});

// Initialize on page load
loadAndApplySettings();

// Re-apply settings when navigating within SPA
let lastUrl = location.href;
new MutationObserver(() => {
  const currentUrl = location.href;
  if (currentUrl !== lastUrl) {
    lastUrl = currentUrl;
    loadAndApplySettings();
  }
}).observe(document, { subtree: true, childList: true });
