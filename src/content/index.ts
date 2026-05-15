import { sendMessage } from '../services/messaging';
import { extractPositions } from './extractor';

console.log('Insights Plus Content Script Initialized');

// Notify background that we are on the Kite page
sendMessage('KITE_READY');

let syncTimeout: number | null = null;

// Function to scan and sync positions (with debounce)
const syncPositions = () => {
  if (syncTimeout) window.clearTimeout(syncTimeout);
  
  syncTimeout = window.setTimeout(() => {
    const data = extractPositions();
    sendMessage('POSITION_UPDATE', data);
    syncTimeout = null;
  }, 500) as unknown as number;
};

// Observe DOM changes to detect tab switches or price updates
const observer = new MutationObserver((mutations) => {
  // Simple debounce/throttle could be added here if needed
  syncPositions();
});

// Start observing the main app container
const appContainer = document.querySelector('#app') || document.body;
observer.observe(appContainer, {
  childList: true,
  subtree: true,
  characterData: true
});

// Initial scan
syncPositions();
