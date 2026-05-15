import React from 'react';
import { Position } from '../../types';

interface PositionListProps {
  positions: Position[];
}

export const PositionList: React.FC<PositionListProps> = ({ positions }) => {
  if (positions.length === 0) {
    return (
      <div className="p-8 text-center border border-dashed border-slate-700 rounded-2xl text-slate-500 text-sm">
        No active positions found on Kite.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
      {positions.map((pos, idx) => {
        const isClosed = pos.quantity === 0;
        return (
          <div 
            key={`${pos.tradingsymbol}-${idx}`}
            className={`bg-slate-800/40 border border-slate-700/50 rounded-2xl p-3 flex flex-col justify-between hover:bg-slate-800/60 transition-all duration-200 cursor-default group shadow-sm ${isClosed ? 'opacity-40 grayscale hover:opacity-70' : 'hover:shadow-md hover:border-slate-600'}`}
          >
            <div className="flex justify-between items-start mb-2">
              <div className="flex flex-col">
                <span className={`text-sm font-bold tracking-tight ${isClosed ? 'text-slate-400' : 'text-slate-100'}`}>
                  {pos.tradingsymbol}
                </span>
                <span className="text-[9px] text-slate-500 font-medium uppercase mt-0.5">
                  {pos.product} • {pos.quantity !== 0 ? 'Active' : 'Closed'}
                </span>
              </div>
              <div className={`text-sm font-mono font-bold ${pos.pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                {pos.pnl >= 0 ? '+' : ''}{pos.pnl.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </div>
            </div>

            <div className="flex justify-between items-end pt-2 border-t border-slate-700/30">
              <div className="text-[10px] text-slate-500 space-x-2 flex items-center">
                <span>Qty: <b className={isClosed ? 'text-slate-500' : 'text-slate-300'}>{pos.quantity}</b></span>
                <span>Avg: <b className={isClosed ? 'text-slate-500' : 'text-slate-300'}>{pos.average_price.toFixed(1)}</b></span>
                {pos.delta !== undefined && (
                  <span className="ml-2 px-1.5 py-0.5 bg-slate-900/50 rounded text-blue-400 font-mono">
                    δ: {pos.delta.toFixed(1)}
                  </span>
                )}
                {pos.iv !== undefined && (
                  <span className="ml-1 px-1.5 py-0.5 bg-slate-900/50 rounded text-purple-400 font-mono">
                    iv: {pos.iv.toFixed(0)}%
                  </span>
                )}
              </div>
              <div className="text-[10px] text-slate-400 font-medium">
                LTP: <span className="font-mono">{pos.last_price.toFixed(1)}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
