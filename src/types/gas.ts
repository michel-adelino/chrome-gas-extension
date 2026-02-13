export interface GasPrice {
  chain: string;
  chainId: string;
  symbol: string;
  color: string;
  low: number;
  average: number;
  high: number;
  unit: string;
  usdCost: number | null;
  timestamp: number;
  status: 'loading' | 'success' | 'error';
  error?: string;
}

export interface GasHistory {
  chainId: string;
  prices: { timestamp: number; average: number }[];
}

export interface AlertSettings {
  enabled: boolean;
  chainId: string;
  threshold: number;
  lastNotified: number | null;
}

export interface StorageData {
  alerts: AlertSettings[];
  history: Record<string, GasHistory>;
  lastFetch: number;
}
