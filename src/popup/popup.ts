/**
 * Popup Script - Recolorizer
 * Manages the extension popup UI and user interactions
 */

interface SaturationConfig {
  enabled: boolean;
  saturation: number;
}

interface DomainSettings {
  [domain: string]: SaturationConfig;
}

// DOM Elements
const domainElement = document.getElementById('domain') as HTMLParagraphElement;
const enableToggle = document.getElementById('enableToggle') as HTMLInputElement;
const saturationSlider = document.getElementById('saturationSlider') as HTMLInputElement;
const currentValue = document.getElementById('currentValue') as HTMLSpanElement;
const sliderSection = document.getElementById('sliderSection') as HTMLDivElement;

let currentDomain = '';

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

  const result = await chrome.storage.sync.get(['domainSettings']);
  const domainSettings: DomainSettings = result.domainSettings || {};
  const config: SaturationConfig = domainSettings[currentDomain] || {
    enabled: true,
    saturation: 100,
  };

  enableToggle.checked = config.enabled;
  saturationSlider.value = config.saturation.toString();
  currentValue.textContent = `${config.saturation}%`;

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
 * Handles enable toggle changes
 */
enableToggle.addEventListener('change', async () => {
  const enabled = enableToggle.checked;
  const saturation = parseInt(saturationSlider.value, 10);

  updateSliderSectionState(enabled);

  await saveSettings({ enabled, saturation });
});

/**
 * Handles saturation slider changes
 */
saturationSlider.addEventListener('input', () => {
  const saturation = parseInt(saturationSlider.value, 10);
  currentValue.textContent = `${saturation}%`;
});

saturationSlider.addEventListener('change', async () => {
  const saturation = parseInt(saturationSlider.value, 10);
  const enabled = enableToggle.checked;

  await saveSettings({ enabled, saturation });
});

// Initialize popup
loadSettings();
