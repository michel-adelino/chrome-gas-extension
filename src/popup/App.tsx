import React, { useState, useEffect, useCallback } from 'react';
import { GasPrice, AlertSettings, GasHistory } from '../types/gas';
import { CHAINS, getGasStatus } from '../services/gasApi';
import GasChart from './components/GasChart';

type Tab = 'prices' | 'chart' | 'alerts';

const App: React.FC = () => {
  const [tab, setTab] = useState<Tab>('prices');
  const [prices, setPrices] = useState<GasPrice[]>([]);
  const [alerts, setAlerts] = useState<AlertSettings[]>([]);
  const [history, setHistory] = useState<Record<string, GasHistory>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchPrices = useCallback(async () => {
    setRefreshing(true);
    try {
      const response = await chrome.runtime.sendMessage({ type: 'FETCH_GAS' });
      if (response?.prices) {
        setPrices(response.prices);
        setLastUpdated(new Date());
      }
    } catch (error) {
      console.error('Error fetching prices:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const fetchAlerts = useCallback(async () => {
    try {
      const response = await chrome.runtime.sendMessage({ type: 'GET_ALERTS' });
      if (response?.alerts) {
        setAlerts(response.alerts);
      }
    } catch (error) {
      console.error('Error fetching alerts:', error);
    }
  }, []);

  const fetchHistory = useCallback(async () => {
    try {
      const response = await chrome.runtime.sendMessage({ type: 'GET_HISTORY' });
      if (response?.history) {
        setHistory(response.history);
      }
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  }, []);

  useEffect(() => {
    fetchPrices();
    fetchAlerts();
    fetchHistory();
  }, [fetchPrices, fetchAlerts, fetchHistory]);

  const updateAlert = async (chainId: string, settings: Partial<AlertSettings>) => {
    await chrome.runtime.sendMessage({ 
      type: 'UPDATE_ALERT', 
      chainId, 
      settings 
    });
    setAlerts(prev => 
      prev.map(a => a.chainId === chainId ? { ...a, ...settings } : a)
    );
  };

  const formatPrice = (value: number, unit: string): string => {
    if (value < 0.01) return value.toExponential(2);
    if (value < 1) return value.toFixed(4);
    if (value < 100) return value.toFixed(2);
    return value.toFixed(0);
  };

  return (
    <div className="app">
      <header className="header">
        <h1>
          <span className="header-icon">⛽</span>
          Gas Fees
        </h1>
        <button 
          className={`refresh-btn ${refreshing ? 'spinning' : ''}`}
          onClick={fetchPrices}
          disabled={refreshing}
        >
          🔄 {refreshing ? 'Updating...' : 'Refresh'}
        </button>
      </header>

      <div className="tabs">
        <button 
          className={`tab ${tab === 'prices' ? 'active' : ''}`}
          onClick={() => setTab('prices')}
        >
          💰 Prices
        </button>
        <button 
          className={`tab ${tab === 'chart' ? 'active' : ''}`}
          onClick={() => { setTab('chart'); fetchHistory(); }}
        >
          📊 History
        </button>
        <button 
          className={`tab ${tab === 'alerts' ? 'active' : ''}`}
          onClick={() => setTab('alerts')}
        >
          🔔 Alerts
        </button>
      </div>

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
        </div>
      ) : (
        <>
          {tab === 'prices' && (
            <div className="gas-list">
              {prices.map((price) => {
                const status = getGasStatus(price);
                return (
                  <div 
                    key={price.chainId} 
                    className={`gas-card ${price.status === 'error' ? 'error-card' : ''}`}
                  >
                    <div className="gas-card-header">
                      <div className="chain-info">
                        <div 
                          className="chain-icon"
                          style={{ backgroundColor: price.color }}
                        >
                          {price.symbol.slice(0, 2)}
                        </div>
                        <span className="chain-name">{price.chain}</span>
                      </div>
                      {price.status === 'success' && (
                        <span className={`status-badge status-${status}`}>
                          {status}
                        </span>
                      )}
                    </div>
                    
                    {price.status === 'success' ? (
                      <div className="gas-prices">
                        <div className="price-item">
                          <div className="price-label">🐢 Slow</div>
                          <div className="price-value">
                            {formatPrice(price.low, price.unit)}
                            <span className="price-unit">{price.unit}</span>
                          </div>
                        </div>
                        <div className="price-item">
                          <div className="price-label">🚶 Standard</div>
                          <div className="price-value">
                            {formatPrice(price.average, price.unit)}
                            <span className="price-unit">{price.unit}</span>
                          </div>
                        </div>
                        <div className="price-item">
                          <div className="price-label">🚀 Fast</div>
                          <div className="price-value">
                            {formatPrice(price.high, price.unit)}
                            <span className="price-unit">{price.unit}</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="gas-prices">
                        <div className="price-item" style={{ flex: 1 }}>
                          <div className="price-value" style={{ color: '#ef4444' }}>
                            ⚠️ Failed to load
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'chart' && (
            <GasChart history={history} chains={CHAINS} />
          )}

          {tab === 'alerts' && (
            <div className="alerts-list">
              {alerts.map((alert) => {
                const chain = CHAINS.find(c => c.chainId === alert.chainId);
                if (!chain) return null;
                
                return (
                  <div key={alert.chainId} className="alert-card">
                    <div className="alert-info">
                      <div 
                        className="chain-icon"
                        style={{ backgroundColor: chain.color }}
                      >
                        {chain.symbol.slice(0, 2)}
                      </div>
                      <div className="alert-details">
                        <div className="alert-chain">{chain.chain}</div>
                        <div className="alert-threshold">
                          Alert when below:
                          <input
                            type="number"
                            className="threshold-input"
                            value={alert.threshold}
                            onChange={(e) => updateAlert(alert.chainId, { 
                              threshold: parseFloat(e.target.value) || 0 
                            })}
                          />
                          {chain.unit}
                        </div>
                      </div>
                    </div>
                    <div 
                      className={`toggle ${alert.enabled ? 'active' : ''}`}
                      onClick={() => updateAlert(alert.chainId, { enabled: !alert.enabled })}
                    >
                      <div className="toggle-knob"></div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {lastUpdated && (
            <div className="last-updated">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default App;
