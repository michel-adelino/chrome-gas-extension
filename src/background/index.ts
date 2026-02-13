import { fetchAllGasPrices, getGasStatus, CHAINS } from '../services/gasApi';
import { AlertSettings, GasHistory, StorageData } from '../types/gas';

const ALARM_NAME = 'gas-check';
const CHECK_INTERVAL_MINUTES = 5;
const HISTORY_MAX_ENTRIES = 288; // 24 hours at 5-min intervals

// Initialize on install
chrome.runtime.onInstalled.addListener(async () => {
  console.log('Gas Fee Comparison extension installed');
  
  // Set up periodic gas checking
  chrome.alarms.create(ALARM_NAME, {
    periodInMinutes: CHECK_INTERVAL_MINUTES,
  });
  
  // Initialize storage with default alerts
  const defaultAlerts: AlertSettings[] = CHAINS.map(chain => ({
    enabled: false,
    chainId: chain.chainId,
    threshold: chain.chainId === 'eth' ? 20 : 10,
    lastNotified: null,
  }));
  
  await chrome.storage.local.set({
    alerts: defaultAlerts,
    history: {},
    lastFetch: 0,
  } as StorageData);
  
  // Fetch initial prices
  await checkGasPrices();
});

// Handle alarms
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === ALARM_NAME) {
    await checkGasPrices();
  }
});

// Check gas prices and potentially send notifications
async function checkGasPrices() {
  try {
    const prices = await fetchAllGasPrices();
    const timestamp = Date.now();
    
    // Get current storage
    const storage = await chrome.storage.local.get(['alerts', 'history']) as StorageData;
    const alerts = storage.alerts || [];
    const history = storage.history || {};
    
    // Update history for each chain
    for (const price of prices) {
      if (price.status !== 'success') continue;
      
      const chainHistory = history[price.chainId] || { chainId: price.chainId, prices: [] };
      chainHistory.prices.push({ timestamp, average: price.average });
      
      // Keep only last 24 hours
      if (chainHistory.prices.length > HISTORY_MAX_ENTRIES) {
        chainHistory.prices = chainHistory.prices.slice(-HISTORY_MAX_ENTRIES);
      }
      
      history[price.chainId] = chainHistory;
      
      // Check alerts
      const alert = alerts.find(a => a.chainId === price.chainId);
      if (alert?.enabled && price.average <= alert.threshold) {
        const cooldown = 30 * 60 * 1000; // 30 minutes
        if (!alert.lastNotified || (timestamp - alert.lastNotified) > cooldown) {
          await sendNotification(price.chain, price.average, price.unit);
          alert.lastNotified = timestamp;
        }
      }
    }
    
    // Save updated data
    await chrome.storage.local.set({ 
      history, 
      alerts,
      lastFetch: timestamp,
      latestPrices: prices,
    });
    
  } catch (error) {
    console.error('Error checking gas prices:', error);
  }
}

async function sendNotification(chain: string, price: number, unit: string) {
  await chrome.notifications.create({
    type: 'basic',
    iconUrl: 'icons/icon128.png',
    title: '⛽ Low Gas Alert!',
    message: `${chain} gas is now ${price.toFixed(2)} ${unit} - good time to transact!`,
    priority: 2,
  });
}

// Listen for messages from popup
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === 'FETCH_GAS') {
    fetchAllGasPrices().then(prices => {
      sendResponse({ prices });
    });
    return true; // Keep channel open for async response
  }
  
  if (message.type === 'GET_HISTORY') {
    chrome.storage.local.get(['history']).then(data => {
      sendResponse({ history: data.history || {} });
    });
    return true;
  }
  
  if (message.type === 'UPDATE_ALERT') {
    chrome.storage.local.get(['alerts']).then(async (data) => {
      const alerts = data.alerts || [];
      const idx = alerts.findIndex((a: AlertSettings) => a.chainId === message.chainId);
      if (idx >= 0) {
        alerts[idx] = { ...alerts[idx], ...message.settings };
        await chrome.storage.local.set({ alerts });
      }
      sendResponse({ success: true });
    });
    return true;
  }
  
  if (message.type === 'GET_ALERTS') {
    chrome.storage.local.get(['alerts']).then(data => {
      sendResponse({ alerts: data.alerts || [] });
    });
    return true;
  }
});
