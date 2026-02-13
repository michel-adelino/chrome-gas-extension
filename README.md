# Gas Fee Comparison - Chrome Extension

A Chrome extension (Manifest V3) that compares real-time gas fees across multiple blockchains including NEAR, Ethereum, Solana, Polygon, Arbitrum, Base, and BSC.

![Gas Fee Comparison](docs/screenshot.png)

## Features

- 💰 **Real-time Gas Prices** - Compare gas fees across 7+ chains at a glance
- 📊 **Historical Charts** - View gas price trends over 1h, 6h, or 24h periods
- 🔔 **Low Gas Alerts** - Get notified when gas prices drop below your threshold
- ⚡ **Fast Updates** - Auto-refreshes every 5 minutes with manual refresh option
- 🎨 **Modern UI** - Beautiful dark theme with smooth animations

## Supported Chains

| Chain | Unit | Data Source |
|-------|------|-------------|
| Ethereum | gwei | Etherscan Gas Oracle |
| NEAR | Tgas | NEAR RPC |
| Solana | lamports | Solana RPC |
| Polygon | gwei | Polygonscan |
| Arbitrum | gwei | Arbiscan |
| Base | gwei | Basescan |
| BSC | gwei | BscScan |

## Installation

### From Source

1. Clone this repository:
   ```bash
   git clone https://github.com/jim-agent/chrome-gas-extension.git
   cd chrome-gas-extension
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build the extension:
   ```bash
   npm run build
   ```

4. Load in Chrome:
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `dist` folder

## Development

```bash
# Install dependencies
npm install

# Development build with watch
npm run dev

# Production build
npm run build
```

## Project Structure

```
chrome-gas-extension/
├── src/
│   ├── background/       # Service worker for alarms & notifications
│   ├── popup/           # React popup UI
│   │   ├── components/  # React components
│   │   ├── App.tsx     # Main app component
│   │   └── styles.css  # Styles
│   ├── services/        # API services
│   ├── types/           # TypeScript types
│   ├── icons/           # Extension icons
│   └── manifest.json    # Chrome extension manifest
├── dist/                # Built extension (gitignored)
├── webpack.config.js    # Webpack configuration
└── tsconfig.json        # TypeScript configuration
```

## API Data Sources

- **Ethereum**: [Etherscan Gas Tracker](https://etherscan.io/gastracker)
- **NEAR**: [NEAR RPC](https://docs.near.org/api/rpc/gas)
- **Solana**: [Solana RPC](https://docs.solana.com/api/http)
- **Polygon**: [Polygonscan](https://polygonscan.com/gastracker)
- **Arbitrum**: [Arbiscan](https://arbiscan.io/gastracker)
- **Base**: [Basescan](https://basescan.org/gastracker)
- **BSC**: [BscScan](https://bscscan.com/gastracker)

## Setting Up Alerts

1. Click the extension icon to open the popup
2. Navigate to the "Alerts" tab (🔔)
3. Set your threshold for each chain
4. Toggle the switch to enable notifications
5. You'll receive a notification when gas drops below your threshold

## License

MIT

## Contributing

Contributions welcome! Please open an issue or PR.

---

Built with ❤️ for the multi-chain future
