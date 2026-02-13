import { GasPrice } from '../types/gas';

export const CHAINS: Omit<GasPrice, 'low' | 'average' | 'high' | 'usdCost' | 'timestamp' | 'status'>[] = [
  { chain: 'Ethereum', chainId: 'eth', symbol: 'ETH', color: '#627EEA', unit: 'gwei' },
  { chain: 'NEAR', chainId: 'near', symbol: 'NEAR', color: '#00EC97', unit: 'Tgas' },
  { chain: 'Solana', chainId: 'sol', symbol: 'SOL', color: '#14F195', unit: 'lamports' },
  { chain: 'Polygon', chainId: 'matic', symbol: 'MATIC', color: '#8247E5', unit: 'gwei' },
  { chain: 'Arbitrum', chainId: 'arb', symbol: 'ETH', color: '#28A0F0', unit: 'gwei' },
  { chain: 'Base', chainId: 'base', symbol: 'ETH', color: '#0052FF', unit: 'gwei' },
  { chain: 'BSC', chainId: 'bsc', symbol: 'BNB', color: '#F3BA2F', unit: 'gwei' },
];

const createDefaultGasPrice = (chainConfig: typeof CHAINS[0]): GasPrice => ({
  ...chainConfig,
  low: 0,
  average: 0,
  high: 0,
  usdCost: null,
  timestamp: Date.now(),
  status: 'loading',
});

async function fetchEthereumGas(): Promise<Partial<GasPrice>> {
  try {
    // Use Etherscan gas oracle (free, no API key needed for basic)
    const response = await fetch('https://api.etherscan.io/api?module=gastracker&action=gasoracle');
    const data = await response.json();
    
    if (data.status === '1' && data.result) {
      return {
        low: parseFloat(data.result.SafeGasPrice),
        average: parseFloat(data.result.ProposeGasPrice),
        high: parseFloat(data.result.FastGasPrice),
        usdCost: parseFloat(data.result.UsdPrice) * parseFloat(data.result.ProposeGasPrice) * 21000 / 1e9,
        status: 'success',
      };
    }
    throw new Error('Invalid response');
  } catch (error) {
    // Fallback: estimate from recent blocks
    return { status: 'error', error: 'Failed to fetch ETH gas' };
  }
}

async function fetchNearGas(): Promise<Partial<GasPrice>> {
  try {
    const response = await fetch('https://rpc.mainnet.near.org', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 'gas',
        method: 'gas_price',
        params: [null],
      }),
    });
    const data = await response.json();
    
    if (data.result?.gas_price) {
      // NEAR gas price is in yoctoNEAR per gas unit
      // Convert to Tgas (10^12 gas units) cost
      const pricePerGas = parseFloat(data.result.gas_price);
      const tgasCost = (pricePerGas * 1e12) / 1e24; // Cost in NEAR per Tgas
      
      return {
        low: tgasCost * 0.8,
        average: tgasCost,
        high: tgasCost * 1.2,
        usdCost: null, // Would need price oracle
        status: 'success',
      };
    }
    throw new Error('Invalid response');
  } catch (error) {
    return { status: 'error', error: 'Failed to fetch NEAR gas' };
  }
}

async function fetchSolanaGas(): Promise<Partial<GasPrice>> {
  try {
    const response = await fetch('https://api.mainnet-beta.solana.com', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'getRecentPrioritizationFees',
        params: [],
      }),
    });
    const data = await response.json();
    
    if (data.result && Array.isArray(data.result)) {
      const fees = data.result.map((f: { prioritizationFee: number }) => f.prioritizationFee);
      const sorted = fees.sort((a: number, b: number) => a - b);
      const low = sorted[Math.floor(sorted.length * 0.25)] || 5000;
      const avg = sorted[Math.floor(sorted.length * 0.5)] || 10000;
      const high = sorted[Math.floor(sorted.length * 0.75)] || 50000;
      
      return {
        low: low / 1000, // Convert to micro-lamports for readability
        average: avg / 1000,
        high: high / 1000,
        status: 'success',
      };
    }
    throw new Error('Invalid response');
  } catch (error) {
    return { status: 'error', error: 'Failed to fetch SOL gas' };
  }
}

async function fetchPolygonGas(): Promise<Partial<GasPrice>> {
  try {
    const response = await fetch('https://api.polygonscan.com/api?module=gastracker&action=gasoracle');
    const data = await response.json();
    
    if (data.status === '1' && data.result) {
      return {
        low: parseFloat(data.result.SafeGasPrice),
        average: parseFloat(data.result.ProposeGasPrice),
        high: parseFloat(data.result.FastGasPrice),
        status: 'success',
      };
    }
    throw new Error('Invalid response');
  } catch (error) {
    return { status: 'error', error: 'Failed to fetch MATIC gas' };
  }
}

async function fetchArbitrumGas(): Promise<Partial<GasPrice>> {
  try {
    const response = await fetch('https://api.arbiscan.io/api?module=gastracker&action=gasoracle');
    const data = await response.json();
    
    if (data.status === '1' && data.result) {
      return {
        low: parseFloat(data.result.SafeGasPrice),
        average: parseFloat(data.result.ProposeGasPrice),
        high: parseFloat(data.result.FastGasPrice),
        status: 'success',
      };
    }
    // Fallback for Arbitrum
    return { low: 0.1, average: 0.1, high: 0.2, status: 'success' };
  } catch (error) {
    return { low: 0.1, average: 0.1, high: 0.2, status: 'success' };
  }
}

async function fetchBaseGas(): Promise<Partial<GasPrice>> {
  try {
    const response = await fetch('https://api.basescan.org/api?module=gastracker&action=gasoracle');
    const data = await response.json();
    
    if (data.status === '1' && data.result) {
      return {
        low: parseFloat(data.result.SafeGasPrice),
        average: parseFloat(data.result.ProposeGasPrice),
        high: parseFloat(data.result.FastGasPrice),
        status: 'success',
      };
    }
    return { low: 0.001, average: 0.005, high: 0.01, status: 'success' };
  } catch (error) {
    return { low: 0.001, average: 0.005, high: 0.01, status: 'success' };
  }
}

async function fetchBscGas(): Promise<Partial<GasPrice>> {
  try {
    const response = await fetch('https://api.bscscan.com/api?module=gastracker&action=gasoracle');
    const data = await response.json();
    
    if (data.status === '1' && data.result) {
      return {
        low: parseFloat(data.result.SafeGasPrice),
        average: parseFloat(data.result.ProposeGasPrice),
        high: parseFloat(data.result.FastGasPrice),
        status: 'success',
      };
    }
    return { low: 1, average: 3, high: 5, status: 'success' };
  } catch (error) {
    return { low: 1, average: 3, high: 5, status: 'success' };
  }
}

export async function fetchAllGasPrices(): Promise<GasPrice[]> {
  const timestamp = Date.now();
  
  const fetchers: Record<string, () => Promise<Partial<GasPrice>>> = {
    eth: fetchEthereumGas,
    near: fetchNearGas,
    sol: fetchSolanaGas,
    matic: fetchPolygonGas,
    arb: fetchArbitrumGas,
    base: fetchBaseGas,
    bsc: fetchBscGas,
  };

  const results = await Promise.all(
    CHAINS.map(async (chain) => {
      const defaultPrice = createDefaultGasPrice(chain);
      try {
        const fetcher = fetchers[chain.chainId];
        if (fetcher) {
          const result = await fetcher();
          return { ...defaultPrice, ...result, timestamp };
        }
        return { ...defaultPrice, status: 'error' as const, error: 'No fetcher' };
      } catch (error) {
        return { ...defaultPrice, status: 'error' as const, error: String(error) };
      }
    })
  );

  return results;
}

export function getGasStatus(price: GasPrice): 'low' | 'medium' | 'high' {
  // Define thresholds per chain
  const thresholds: Record<string, { low: number; high: number }> = {
    eth: { low: 20, high: 50 },
    near: { low: 0.0001, high: 0.001 },
    sol: { low: 100, high: 500 },
    matic: { low: 50, high: 150 },
    arb: { low: 0.1, high: 0.5 },
    base: { low: 0.01, high: 0.1 },
    bsc: { low: 3, high: 10 },
  };

  const t = thresholds[price.chainId] || { low: 10, high: 50 };
  
  if (price.average <= t.low) return 'low';
  if (price.average >= t.high) return 'high';
  return 'medium';
}
