/**
 * Popup Script - Recolorizer
 * Manages the extension popup UI and user interactions
 */

// Make this file a module
export {};

interface SaturationConfig {
  enabled: boolean;
  saturation: number;
}

interface DomainSettings {
  [domain: string]: SaturationConfig;
}

// DOM Elements
const domainElement = document.getElementById('domain') as HTMLParagraphElement;
const globalToggle = document.getElementById('globalToggle') as HTMLInputElement;
const enableToggle = document.getElementById('enableToggle') as HTMLInputElement;
const saturationSlider = document.getElementById('saturationSlider') as HTMLInputElement;
const currentValue = document.getElementById('currentValue') as HTMLSpanElement;
const sliderSection = document.getElementById('sliderSection') as HTMLDivElement;
const siteControls = document.getElementById('siteControls') as HTMLDivElement;
const beforeAfterToggle = document.getElementById('beforeAfterToggle') as HTMLButtonElement;
const toggleButtonText = document.getElementById('toggleButtonText') as HTMLSpanElement;

let currentDomain = '';
let isShowingOriginal = false;

/**
 * Gets the current active tab's domain
 */
async function getCurrentDomain(): Promise<string> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab.url) {
    const url = new URL(tab.url);
    return url.hostname;
  }
  return '';
}

/**
 * Loads settings for the current domain
 */
async function loadSettings(): Promise<void> {
  currentDomain = await getCurrentDomain();
  domainElement.textContent = currentDomain;

  const result = await chrome.storage.sync.get(['domainSettings', 'globalEnabled']);
  const domainSettings: DomainSettings = result.domainSettings || {};
  const globalEnabled = result.globalEnabled !== false; // Default to true
  const config: SaturationConfig = domainSettings[currentDomain] || {
    enabled: true,
    saturation: 100,
  };

  globalToggle.checked = globalEnabled;
  enableToggle.checked = config.enabled;
  saturationSlider.value = config.saturation.toString();
  currentValue.textContent = `${config.saturation}%`;

  updateGlobalState(globalEnabled);
  updateSliderSectionState(config.enabled);
}

/**
 * Saves settings for the current domain
 */
async function saveSettings(config: SaturationConfig): Promise<void> {
  const result = await chrome.storage.sync.get(['domainSettings']);
  const domainSettings: DomainSettings = result.domainSettings || {};

  domainSettings[currentDomain] = config;

  await chrome.storage.sync.set({ domainSettings });

  // Notify content script to update
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab.id) {
    chrome.tabs.sendMessage(tab.id, { type: 'updateSettings' });
  }
}

/**
 * Updates the global UI state
 */
function updateGlobalState(enabled: boolean): void {
  if (enabled) {
    siteControls.classList.remove('disabled');
  } else {
    siteControls.classList.add('disabled');
  }
}

/**
 * Updates the slider section visibility based on enabled state
 */
function updateSliderSectionState(enabled: boolean): void {
  if (enabled) {
    sliderSection.classList.remove('disabled');
  } else {
    sliderSection.classList.add('disabled');
  }
}

/**
 * Notifies content script to update
 */
async function notifyContentScript(message: any): Promise<void> {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab.id) {
    chrome.tabs.sendMessage(tab.id, message);
  }
}

/**
 * Handles global toggle changes
 */
globalToggle.addEventListener('change', async () => {
  const enabled = globalToggle.checked;

  await chrome.storage.sync.set({ globalEnabled: enabled });
  updateGlobalState(enabled);

  // Notify all tabs to update
  await notifyContentScript({ type: 'updateSettings' });
});

/**
 * Handles enable toggle changes
 */
enableToggle.addEventListener('change', async () => {
  const enabled = enableToggle.checked;
  const saturation = parseInt(saturationSlider.value, 10);

  updateSliderSectionState(enabled);

  await saveSettings({ enabled, saturation });
});

/**
 * Handles saturation slider changes - Real-time preview
 */
let previewTimeout: number | null = null;

saturationSlider.addEventListener('input', async () => {
  const saturation = parseInt(saturationSlider.value, 10);
  currentValue.textContent = `${saturation}%`;

  // Clear previous timeout
  if (previewTimeout !== null) {
    clearTimeout(previewTimeout);
  }

  // Debounce the preview update (300ms)
  previewTimeout = window.setTimeout(async () => {
    const enabled = enableToggle.checked;
    await saveSettings({ enabled, saturation });
  }, 300);
});

/**
 * Handles before/after toggle
 */
beforeAfterToggle.addEventListener('click', async () => {
  isShowingOriginal = !isShowingOriginal;

  if (isShowingOriginal) {
    // Show original (disable filter temporarily)
    beforeAfterToggle.classList.add('active');
    toggleButtonText.textContent = 'Show Modified';
    await notifyContentScript({ type: 'showOriginal' });
  } else {
    // Show modified (re-enable filter)
    beforeAfterToggle.classList.remove('active');
    toggleButtonText.textContent = 'Show Original';
    await notifyContentScript({ type: 'updateSettings' });
  }
});

// Initialize popup
loadSettings();
