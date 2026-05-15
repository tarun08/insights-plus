export interface OptionDetails {
  symbol: string;
  strike: number;
  type: 'CE' | 'PE';
  expiry: Date;
  isOption: boolean;
}

export const parseOptionSymbol = (tradingsymbol: string): OptionDetails => {
  // Typical Kite format: "NIFTY 19th MAY 23100 PE" or "NIFTY24MAY22500CE"
  const cleanSymbol = tradingsymbol.toUpperCase().replace(/\s+/g, ' ');
  
  const isCE = cleanSymbol.endsWith(' CE') || cleanSymbol.endsWith('CE');
  const isPE = cleanSymbol.endsWith(' PE') || cleanSymbol.endsWith('PE');
  
  if (!isCE && !isPE) {
    return { symbol: tradingsymbol, strike: 0, type: 'CE', expiry: new Date(), isOption: false };
  }

  const parts = cleanSymbol.split(' ');
  const type: 'CE' | 'PE' = isCE ? 'CE' : 'PE';
  
  // Extract Strike (usually the part before CE/PE)
  // Logic: find the last part that is a number
  let strike = 0;
  for (let i = parts.length - 1; i >= 0; i--) {
    const val = parseFloat(parts[i]);
    if (!isNaN(val) && val > 100) { // Strikes are usually > 100
      strike = val;
      break;
    }
  }

  // Simplified Expiry parsing for now (needs more robust handling for weekly/monthly)
  // We'll default to a placeholder date until we refine the date parser
  const expiry = new Date(); 

  return {
    symbol: parts[0],
    strike,
    type,
    expiry,
    isOption: true
  };
};
