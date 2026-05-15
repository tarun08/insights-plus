import { addMessageListener } from '../services/messaging';
import { Position, Indices } from '../types';

let latestPositions: Position[] = [];
let latestIndices: Indices = {};

chrome.runtime.onInstalled.addListener(() => {
  console.log('Insights Plus Extension Installed');
});

// Enable side panel behavior
chrome.sidePanel
  .setPanelBehavior({ openPanelOnActionClick: true })
  .catch((error) => console.error(error));

// Listen for messages from content scripts or side panel
addMessageListener((message, sender, sendResponse) => {
  console.log(`[Insight+ Background] Received: ${message.type}`, message.payload);

  if (message.type === 'POSITION_UPDATE') {
    latestPositions = message.payload.positions;
    latestIndices = message.payload.indices;
    // Broadcast to side panel
    chrome.runtime.sendMessage(message);
    sendResponse({ status: 'ok' });
  }

  if (message.type === 'KITE_READY') {
    console.log('[Insight+ Background] Kite page is ready.');
    setIsKiteActiveInStore(true);
    sendResponse({ status: 'acknowledged', positions: latestPositions, indices: latestIndices });
    chrome.runtime.sendMessage({ type: 'KITE_READY' });
  }

  if (message.type === 'GET_POSITIONS') {
    sendResponse({ positions: latestPositions, indices: latestIndices });
  }

  return true; // Keep the message channel open for async responses
});

function setIsKiteActiveInStore(active: boolean) {
  // We can add storage persistence here later
}
