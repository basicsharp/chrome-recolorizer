# Recolorizer

A Chrome extension that removes or adjusts grayscale and desaturation CSS filters on websites, giving you control over color saturation.

## Features

### Core Functionality
- **Per-Domain Settings**: Configure saturation levels independently for each website
- **Custom Saturation Control**: Adjust color saturation with a slider (0%, 25%, 50%, 75%, 100%)
- **Persistent Settings**: Your preferences are saved and synced across devices

### Phase 1 Enhancements ✨
- **Global Enable/Disable**: Master switch to control the entire extension
- **Real-time Preview**: See changes instantly as you move the slider (no apply button needed!)
- **Before/After Comparison**: Toggle button to compare original vs modified view
- **Professional Icons**: Color spectrum gradient design representing saturation control
- **Modern UI**: Clean, intuitive popup with smooth transitions and hover effects

## Installation

### Development Build

1. **Prerequisites**:
   - Node.js 16+ and npm
   - Chrome or Chromium-based browser

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Build the extension**:
   ```bash
   npm run build
   ```

4. **Load in Chrome**:
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

### Development Mode

For development with hot reload:
```bash
npm run dev
```

## Usage

1. **Click the extension icon** in your browser toolbar
2. **Use the global toggle** to enable/disable the entire extension
3. **Toggle per-site** to enable/disable for the current website
4. **Adjust the slider** to set your preferred saturation level:
   - **0%**: Completely grayscale
   - **25%**: Subtle color
   - **50%**: Moderate saturation
   - **75%**: High saturation
   - **100%**: Full color restoration (removes all grayscale filters)
5. **Click "Show Original"** to temporarily see the unmodified page
6. Changes apply **instantly** with real-time preview
7. Settings are **automatically saved** per domain

## How It Works

Recolorizer detects and overrides CSS filters that desaturate or grayscale web pages. It injects custom styles to apply your preferred saturation level, ensuring websites display with the colors you want to see.

### Technical Details

- **Manifest V3**: Uses the latest Chrome extension architecture
- **Content Scripts**: Dynamically inject CSS filters
- **Chrome Storage API**: Persist settings per domain
- **TypeScript**: Type-safe codebase
- **Vite**: Fast build tool with HMR support

## Project Structure

```
chrome-recolorizer/
├── public/
│   ├── icons/          # Extension icons
│   └── manifest.json   # Extension manifest
├── src/
│   ├── background/     # Service worker
│   ├── content/        # Content script for DOM manipulation
│   └── popup/          # Popup UI (HTML, CSS, TypeScript)
├── dist/               # Build output
└── vite.config.ts      # Build configuration
```

## Development

### Commands

- `npm run dev` - Build with watch mode
- `npm run build` - Production build
- `npm run type-check` - TypeScript type checking

### Design Principles

- **KISS**: Simple, focused functionality
- **SOLID**: Clean separation of concerns
- **YAGNI**: No unnecessary features

## Contributing

Contributions are welcome! Please follow conventional commit messages:

```
feat: add new feature
fix: bug fix
docs: documentation changes
style: formatting, missing semicolons, etc.
refactor: code restructuring
test: adding tests
chore: maintenance
```

## License

MIT

## Credits

Based on the [chrome-extension-boilerplate-react-vite](https://github.com/Jonghakseo/chrome-extension-boilerplate-react-vite) boilerplate.

## Support

If you encounter any issues or have suggestions, please open an issue on GitHub.
