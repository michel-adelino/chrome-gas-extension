import React, { useState, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { GasHistory } from '../../types/gas';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface Chain {
  chain: string;
  chainId: string;
  symbol: string;
  color: string;
  unit: string;
}

interface GasChartProps {
  history: Record<string, GasHistory>;
  chains: Chain[];
}

const GasChart: React.FC<GasChartProps> = ({ history, chains }) => {
  const [selectedChain, setSelectedChain] = useState('eth');
  const [timeRange, setTimeRange] = useState<'1h' | '6h' | '24h'>('6h');

  const chainData = useMemo(() => {
    const chainHistory = history[selectedChain];
    if (!chainHistory || !chainHistory.prices.length) {
      return null;
    }

    const now = Date.now();
    const ranges = {
      '1h': 60 * 60 * 1000,
      '6h': 6 * 60 * 60 * 1000,
      '24h': 24 * 60 * 60 * 1000,
    };

    const cutoff = now - ranges[timeRange];
    const filtered = chainHistory.prices.filter(p => p.timestamp >= cutoff);

    return filtered;
  }, [history, selectedChain, timeRange]);

  const chain = chains.find(c => c.chainId === selectedChain);

  const chartData = useMemo(() => {
    if (!chainData || !chain) {
      return {
        labels: [],
        datasets: [],
      };
    }

    return {
      labels: chainData.map(p => {
        const date = new Date(p.timestamp);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      }),
      datasets: [
        {
          label: `${chain.chain} Gas (${chain.unit})`,
          data: chainData.map(p => p.average),
          borderColor: chain.color,
          backgroundColor: `${chain.color}20`,
          fill: true,
          tension: 0.3,
          pointRadius: 2,
          pointHoverRadius: 5,
        },
      ],
    };
  }, [chainData, chain]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
        },
        ticks: {
          color: '#71717a',
          maxTicksLimit: 6,
          font: {
            size: 10,
          },
        },
      },
      y: {
        grid: {
          color: 'rgba(255, 255, 255, 0.05)',
        },
        ticks: {
          color: '#71717a',
          font: {
            size: 10,
          },
        },
      },
    },
  };

  return (
    <div>
      <div className="chart-container">
        <div className="chart-header">
          <select 
            className="chain-select"
            value={selectedChain}
            onChange={(e) => setSelectedChain(e.target.value)}
          >
            {chains.map(c => (
              <option key={c.chainId} value={c.chainId}>
                {c.chain}
              </option>
            ))}
          </select>
          
          <div style={{ display: 'flex', gap: '4px' }}>
            {(['1h', '6h', '24h'] as const).map(range => (
              <button
                key={range}
                className={`tab ${timeRange === range ? 'active' : ''}`}
                style={{ padding: '6px 10px', fontSize: '11px' }}
                onClick={() => setTimeRange(range)}
              >
                {range}
              </button>
            ))}
          </div>
        </div>
        
        <div className="chart-wrapper">
          {chainData && chainData.length > 0 ? (
            <Line data={chartData} options={options} />
          ) : (
            <div style={{ 
              height: '100%', 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              color: '#71717a',
              fontSize: '13px'
            }}>
              📈 No history data yet. Check back in a few minutes!
            </div>
          )}
        </div>
      </div>

      {chain && chainData && chainData.length > 0 && (
        <div className="gas-card" style={{ marginTop: '12px' }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-around', 
            textAlign: 'center' 
          }}>
            <div>
              <div style={{ color: '#71717a', fontSize: '11px', marginBottom: '4px' }}>
                Min
              </div>
              <div style={{ fontWeight: 600, color: '#22c55e' }}>
                {Math.min(...chainData.map(p => p.average)).toFixed(2)}
              </div>
            </div>
            <div>
              <div style={{ color: '#71717a', fontSize: '11px', marginBottom: '4px' }}>
                Avg
              </div>
              <div style={{ fontWeight: 600 }}>
                {(chainData.reduce((a, b) => a + b.average, 0) / chainData.length).toFixed(2)}
              </div>
            </div>
            <div>
              <div style={{ color: '#71717a', fontSize: '11px', marginBottom: '4px' }}>
                Max
              </div>
              <div style={{ fontWeight: 600, color: '#ef4444' }}>
                {Math.max(...chainData.map(p => p.average)).toFixed(2)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GasChart;
