# Insights Plus 🚀
**Real-time Risk Analytics & AI Journaling for Zerodha Kite**

Insights Plus is a high-performance browser extension designed for professional options traders. It seamlessly integrates with the Zerodha Kite dashboard to provide advanced real-time risk metrics, Greeks calculation, and AI-driven trade insights in a premium side panel.

## ✨ Key Features
- **Real-time Sync**: Automatically extracts positions and spot prices from the Kite dashboard without any manual input.
- **Advanced Options Math**: Calculates **Delta** and **Implied Volatility (IV)** for each position using the Black-Scholes model.
- **Portfolio Summary**: Track your **Total P&L** and **Net Portfolio Delta** in a dedicated overview.
- **Premium UI**: Dark-themed, responsive side panel with glassmorphism aesthetics and dynamic layout support.
- **AI Insights**: Placeholder for AI-driven trade journaling and analysis.

## 🛠 Tech Stack
- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Bundler**: Vite 5 (Custom multi-stage build process for Manifest V3)
- **Extension**: Manifest V3, Side Panel API, Content Scripts, Service Workers
- **Analytics**: Custom Black-Scholes engine for options math.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```

### Building the Extension
Since Chrome content scripts have specific module requirements, we use a custom multi-stage build process:
```bash
npm run build
```
This command runs:
1. `tsc`: Type checking.
2. `vite build`: Compiles the Side Panel and Background Service Worker.
3. `vite build -c vite.config.content.ts`: Compiles the Content Script as a standalone IIFE.

### Loading in Browser
1. Open Chrome or Edge and navigate to `chrome://extensions/`.
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the `dist` folder in this project directory.
4. Open [Zerodha Kite](https://kite.zerodha.com/) and click the extension icon to open the side panel.

## 📁 Project Structure
- `src/content`: DOM scraping and data extraction logic.
- `src/background`: Messaging hub and state management.
- `src/sidepanel`: React application for the main UI.
- `src/utils`: Black-Scholes math and symbol parsing utilities.
- `public`: Extension manifest and static assets.

## 🛡 Disclaimer
Insights Plus is a third-party tool and is not affiliated with Zerodha. Trading involves significant risk. Always verify data independently before making financial decisions.
