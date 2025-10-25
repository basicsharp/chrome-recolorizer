# CLAUDE.md - Recolorizer Development Documentation

## Project Overview

**Recolorizer** is a Chrome extension that removes or adjusts grayscale/desaturation CSS filters applied to websites. Users can choose between normal color restoration or custom saturation levels.

### Design Principles
- **KISS**: Simple, focused functionality
- **SOLID**: Clean separation of concerns between content script, popup, and background
- **YAGNI**: Only implementing required features without over-engineering

## Technical Architecture

### Core Components

#### 1. Content Script (`src/content/content.ts`)
- **Responsibility**: DOM manipulation and filter application
- **Key Functions**:
  - `applyFilterOverride(saturation: number)`: Injects CSS to override filters
  - `removeFilterOverride()`: Removes custom styles
  - `loadAndApplySettings()`: Loads domain-specific settings from storage
- **SOLID Compliance**: Single Responsibility - handles only DOM and CSS manipulation

#### 2. Popup UI (`src/popup/`)
- **Responsibility**: User interface and settings management
- **Components**:
  - `popup.html`: Structure with toggle and slider
  - `popup.css`: Styling with gradient theme
  - `popup.ts`: Event handling and storage operations
- **Features**:
  - Toggle to enable/disable per domain
  - Slider with marks at 0%, 25%, 50%, 75%, 100%
  - Real-time value display
  - Domain-specific settings persistence

#### 3. Background Service Worker (`src/background/background.ts`)
- **Responsibility**: Extension lifecycle and initialization
- **Key Functions**:
  - Initializes default settings on install
  - Manages global extension state

### Data Storage

```typescript
interface SaturationConfig {
  enabled: boolean;
  saturation: number; // 0-100
}

interface DomainSettings {
  [domain: string]: SaturationConfig;
}
```

**Chrome Storage Schema**:
- `globalEnabled`: boolean - Global extension state
- `domainSettings`: DomainSettings - Per-domain configurations

### Build System

- **Vite**: Fast build tool with HMR
- **TypeScript**: Type-safe development
- **Output Structure**:
  ```
  dist/
  ├── popup/
  │   ├── popup.html
  │   ├── popup.css
  │   └── popup.js
  ├── content/
  │   └── content.js
  ├── background/
  │   └── background.js
  ├── icons/
  └── manifest.json
  ```

## Development Sessions

### Session 1: Initial Setup (2025-10-25)
- **Created**: Project structure based on chrome-extension-boilerplate-react-vite
- **Implemented**:
  - Manifest V3 configuration
  - Content script with filter override logic
  - Popup UI with slider (0-100% in 25% increments)
  - Chrome Storage API integration for per-domain settings
  - Background service worker for initialization
- **Technologies**: TypeScript, Vite, Chrome Extensions API
- **Status**: Core functionality complete, ready for testing

### Key Design Decisions

1. **Per-Domain Settings**: Each website can have independent saturation settings
2. **Saturation Over Grayscale**: Using `saturate()` filter is more flexible than just removing grayscale
3. **CSS Injection**: Override styles with `!important` to ensure precedence
4. **Storage Sync**: Using `chrome.storage.sync` for cross-device settings
5. **MutationObserver**: Handles SPA navigation without page reload

## Testing Checklist

- [ ] Install extension in Chrome
- [ ] Test on grayscale website
- [ ] Verify slider works at all levels (0%, 25%, 50%, 75%, 100%)
- [ ] Confirm settings persist per domain
- [ ] Test toggle on/off functionality
- [ ] Check SPA navigation handling
- [ ] Verify storage sync across sessions

## Known Limitations

1. **Aggressive Filters**: Some sites may use inline styles or complex filter chains
2. **Performance**: Applying filters on large DOM trees may have minor performance impact
3. **CSS Specificity**: Some deeply nested or scoped styles might resist override

## Future Enhancements (YAGNI - Not Implemented)

- Global enable/disable toggle
- Custom filter presets
- Whitelist/blacklist functionality
- Export/import settings
- Advanced filter detection
- Options page

## Dependencies

```json
{
  "devDependencies": {
    "@types/chrome": "^0.0.254",
    "@types/node": "^20.10.4",
    "typescript": "^5.3.3",
    "vite": "^5.0.7"
  }
}
```

## Build Commands

- `npm run dev`: Build with watch mode for development
- `npm run build`: Production build
- `npm run type-check`: TypeScript type checking

## File Structure

```
chrome-recolorizer/
├── public/
│   ├── icons/          # Extension icons (16, 32, 48, 128)
│   └── manifest.json   # Chrome extension manifest
├── src/
│   ├── background/     # Service worker
│   ├── content/        # Content script
│   └── popup/          # Popup UI (HTML, CSS, TS)
├── dist/               # Build output
├── package.json
├── tsconfig.json
├── vite.config.ts
├── CLAUDE.md          # This file
└── README.md          # User documentation
```

## Troubleshooting

### Extension Not Working
1. Check if extension is enabled in chrome://extensions/
2. Verify content script is injected (check DevTools)
3. Check storage permissions in manifest.json

### Filters Not Applied
1. Inspect element to see if styles are injected
2. Check for CSP (Content Security Policy) restrictions
3. Verify filter syntax in content script

### Settings Not Saving
1. Check chrome.storage.sync quota (100KB limit)
2. Verify permissions in manifest.json
3. Check browser console for errors

---

**Last Updated**: 2025-10-25
**Version**: 1.0.0
