import React, { useEffect, useState } from 'react';
import { Position, Indices } from '../types';
import { addMessageListener } from '../services/messaging';
import { PositionList } from './components/PositionList';
import { parseOptionSymbol } from '../utils/optionsParser';
import { calculateGreeks, calculateIV } from '../utils/blackScholes';

const App: React.FC = () => {
  const [positions, setPositions] = useState<Position[]>([]);
  const [indices, setIndices] = useState<Indices>({});
  const [isKiteActive, setIsKiteActive] = useState(false);

  useEffect(() => {
    console.log('[Insights Plus SidePanel] Component mounted.');
    
    const requestData = () => {
      console.log('[Insights Plus SidePanel] Requesting initial positions...');
      chrome.runtime.sendMessage({ type: 'GET_POSITIONS' }, (response) => {
        console.log('[Insights Plus SidePanel] Received initial response:', response);
        if (response?.positions) {
          setPositions(response.positions);
          if (response.indices) setIndices(response.indices);
          setIsKiteActive(true);
        }
      });
    };

    // 1. Initial data request
    requestData();

    // 2. Listen for live updates
    const removeListener = addMessageListener((message) => {
      console.log(`[Insight+ SidePanel] Received message: ${message.type}`, message.payload);
      if (message.type === 'POSITION_UPDATE') {
        setPositions(message.payload.positions);
        if (message.payload.indices) setIndices(message.payload.indices);
        setIsKiteActive(true);
      }
      if (message.type === 'KITE_READY') {
        setIsKiteActive(true);
        requestData(); // Fetch the positions again if Kite just became ready
      }
    });

    return () => removeListener();
  }, []);

  // Calculate Enhanced Position Data
  const enrichedPositions = positions.map(pos => {
    const details = parseOptionSymbol(pos.tradingsymbol);
    if (!details.isOption) return pos;

    const spot = indices[details.symbol] || indices['NIFTY 50'] || 0;
    if (spot === 0) return pos;

    // Time to expiry (approx for now: 5 days)
    const t = 5 / 365; 
    const r = 0.07;

    const iv = calculateIV(pos.last_price, spot, details.strike, t, r, details.type);
    const { delta } = calculateGreeks(spot, details.strike, t, iv, r, details.type);

    return {
      ...pos,
      delta: delta * pos.quantity, // Individual position delta
      iv: iv * 100
    };
  });

  const totalPnl = positions.reduce((acc, pos) => acc + pos.pnl, 0);
  const netDelta = enrichedPositions.reduce((acc, pos) => acc + (pos.delta || 0), 0);

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4 font-sans flex flex-col">
      <header className="flex items-center justify-between mb-6 border-b border-slate-800 pb-4">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent">
          Insights Plus
        </h1>
        <div className="flex items-center gap-2">
          <span className={`w-2 h-2 rounded-full ${isKiteActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-600'}`}></span>
          <span className="text-xs text-slate-400 font-medium uppercase tracking-tight">
            {isKiteActive ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </header>
      
      <main className="flex-1 space-y-8 overflow-y-auto pr-1 custom-scrollbar">
        {/* Portfolio Summary */}
        <section className="bg-slate-800/20 rounded-[2rem] p-6 border border-slate-700/40 backdrop-blur-md">
          <h2 className="text-slate-500 text-[10px] font-black uppercase mb-4 tracking-[0.2em] text-center">Portfolio Overview</h2>
          <div className="grid grid-cols-2 gap-4">
            <MetricCard 
              label="Total P&L" 
              value={`${totalPnl >= 0 ? '+' : ''}${totalPnl.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`} 
              color={totalPnl >= 0 ? 'text-emerald-400' : 'text-rose-400'} 
            />
            <MetricCard label="Max Profit" value="--" color="text-blue-400" />
            <MetricCard label="Net Delta" value={netDelta.toFixed(1)} color={netDelta >= 0 ? 'text-emerald-400' : 'text-rose-400'} />
            <MetricCard label="Net Theta" value="0" color="text-slate-300" />
          </div>
        </section>

        {/* Positions Section */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-slate-500 text-xs font-bold uppercase tracking-widest">Active Positions</h2>
            <span className="text-[10px] text-slate-600 font-mono">{positions.length} Trades</span>
          </div>
          <PositionList positions={enrichedPositions} />
        </section>

        {/* AI Trade Journal */}
        <section className="bg-slate-800/40 rounded-2xl p-4 border border-slate-700/50">
          <h2 className="text-slate-500 text-xs font-bold uppercase mb-3 tracking-widest">AI Insights</h2>
          <div className="p-3 bg-slate-900/50 rounded-xl border border-slate-700/30 text-sm text-slate-400 italic">
            "Syncing with your trading activity..."
          </div>
        </section>
      </main>

      <footer className="mt-6 pt-4 text-center text-slate-600 text-[10px] uppercase tracking-[0.2em] border-t border-slate-800/50">
        Insights Plus v0.0.1 • Alpha
      </footer>
    </div>
  );
}

function MetricCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="bg-slate-900/40 p-4 rounded-2xl border border-slate-700/30 flex flex-col items-center justify-center text-center shadow-inner">
      <p className="text-[10px] text-slate-500 uppercase font-bold mb-1 tracking-widest">{label}</p>
      <p className={`text-2xl font-mono font-bold ${color} drop-shadow-sm`}>{value}</p>
    </div>
  );
}

export default App;
