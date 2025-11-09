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
  - `popup.html`: Structure with toggles, slider, and action buttons
  - `popup.css`: Styling with gradient theme and smooth transitions
  - `popup.ts`: Event handling and storage operations with debouncing
- **Features**:
  - **Global enable/disable toggle**: Master switch for entire extension
  - **Per-site toggle**: Enable/disable per domain
  - **Real-time preview**: Slider changes apply immediately (300ms debounce)
  - **Before/after comparison**: Toggle button to compare original vs modified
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

### Session 2: Phase 1 Enhancements (2025-10-25)
- **Icon Design**:
  - Created professional SVG icons with color spectrum gradient
  - Automated PNG conversion using Sharp library
  - Icons feature gradient from grayscale to color (representing saturation)
- **Global Control**:
  - Added master enable/disable toggle for entire extension
  - Cascading UI state management (global toggle disables site controls)
- **Real-time Preview**:
  - Slider changes now apply immediately with 300ms debounce
  - Eliminated need for "Apply" button - instant feedback
  - Performance optimized with timeout clearing
- **Before/After Comparison**:
  - Added toggle button to compare original vs modified view
  - Visual feedback with active state styling
  - Message-based communication with content script
- **UI/UX Improvements**:
  - Added visual divider between global and site controls
  - Improved button styling with hover effects
  - Enhanced layout hierarchy
- **Status**: Phase 1 complete - all quick wins implemented

### Key Design Decisions

1. **Per-Domain Settings**: Each website can have independent saturation settings
2. **Saturation Over Grayscale**: Using `saturate()` filter is more flexible than just removing grayscale
3. **CSS Injection**: Override styles with `!important` to ensure precedence
4. **Storage Sync**: Using `chrome.storage.sync` for cross-device settings
5. **MutationObserver**: Handles SPA navigation without page reload
6. **Debounced Preview**: 300ms debounce prevents excessive updates while dragging slider
7. **Message-based Architecture**: Popup communicates with content script via Chrome messaging API
8. **Hierarchical Controls**: Global toggle takes precedence over site-specific settings

## Testing Checklist

### Core Functionality
- [ ] Install extension in Chrome
- [ ] Test on grayscale website
- [ ] Verify slider works at all levels (0%, 25%, 50%, 75%, 100%)
- [ ] Confirm settings persist per domain
- [ ] Test toggle on/off functionality
- [ ] Check SPA navigation handling
- [ ] Verify storage sync across sessions

### Phase 1 Features
- [ ] Global enable/disable toggle works across all tabs
- [ ] Real-time preview updates as slider moves
- [ ] Before/after toggle shows original page
- [ ] Icons display correctly in toolbar and extension manager
- [ ] UI hierarchy (global toggle disables site controls)
- [ ] Debouncing works (no excessive updates during slider drag)

## Known Limitations

1. **Aggressive Filters**: Some sites may use inline styles or complex filter chains
2. **Performance**: Applying filters on large DOM trees may have minor performance impact
3. **CSS Specificity**: Some deeply nested or scoped styles might resist override

## Future Enhancements

### ✅ Phase 1 Complete (Quick Wins)
- ✅ Global enable/disable toggle
- ✅ Real-time preview mode
- ✅ Before/after comparison toggle
- ✅ Professional icon design

### 📋 Phase 2 (Core Features)
- Options page for managing all domains
- Quick saturation presets
- Import/export settings
- Better error handling

### 🚀 Phase 3 (Polish)
- Dark mode support
- Keyboard shortcuts
- Performance optimization
- Chrome Web Store publication

### 💡 Phase 4 (Advanced)
- Auto-detection of grayscale sites
- Firefox compatibility
- Advanced filter detection
- Wildcard domain support

## Dependencies

```json
{
  "devDependencies": {
    "@types/chrome": "^0.0.254",
    "@types/node": "^20.10.4",
    "typescript": "^5.3.3",
    "vite": "^5.0.7",
    "sharp": "^0.33.x"  // For icon generation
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
│   ├── icons/          # Extension icons (SVG + PNG, 16, 32, 48, 128)
│   └── manifest.json   # Chrome extension manifest
├── src/
│   ├── background/     # Service worker
│   ├── content/        # Content script
│   └── popup/          # Popup UI (HTML, CSS, TS)
├── scripts/            # Build scripts
│   ├── generate-icons.js  # SVG icon generator
│   └── svg-to-png.js      # PNG converter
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
**Version**: 1.1.0 (Phase 1 Complete)
