# Zenith Browser

A privacy-first Chromium-based desktop browser with Browse-to-Earn rewards, built with Electron.js.

## Features

- **Privacy Shield**: Block ads and trackers with a simple toggle
- **Browse-to-Earn**: Earn ZEN tokens by viewing privacy-safe ads
- **Web3 Integration**: Built-in Ethereum wallet for rewards
- **Clean UI**: Chrome/Brave-like interface with modern design

## Getting Started

### Installation

```bash
cd zenith-browser
npm install
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
npm start
```

## Technology Stack

- **Electron.js** - Desktop application framework
- **TypeScript** - Type-safe development
- **Vite** - Fast build tooling
- **Ethers.js** - Web3 wallet integration
- **electron-store** - Persistent state management

## How It Works

1. **Privacy Engine**: Uses Electron's `session.webRequest` API to intercept and block requests to known ad and tracker domains
2. **Rewards System**: Tracks engagement points when users view Zenith-Safe ads
3. **Wallet Integration**: Generates a unique Ethereum wallet for each user to receive rewards

## License

MIT
