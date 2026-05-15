import { Position, Indices } from '../types';

export const extractPositions = (): { positions: Position[]; indices: Indices } => {
  // Extract Indices (Spot Prices)
  const indices: Record<string, number> = {};
  document.querySelectorAll('.index-item').forEach(item => {
    const name = item.querySelector('.instrument')?.textContent?.trim();
    const price = parseFloat(item.querySelector('.last-price')?.textContent?.replace(/,/g, '') || '0');
    if (name && price) indices[name] = price;
  });

  // Target both Day and Net positions tables
  const tables = document.querySelectorAll('.positions table, .day-positions table');
  const positions: Position[] = [];

  tables.forEach((table) => {
    const rows = table.querySelectorAll('tbody tr');
    
    rows.forEach((row) => {
      // Skip summary or empty rows
      if (row.classList.contains('empty') || row.classList.contains('total')) return;

      try {
        // More robust selectors targeting common Kite classes
        const symbolEl = row.querySelector('.instrument .tradingsymbol, [data-field="tradingsymbol"]');
        const productEl = row.querySelector('.product');
        const qtyEl = row.querySelector('.quantity, [data-field="quantity"]');
        const avgEl = row.querySelector('.average-price, [data-field="average_price"]');
        const ltpEl = row.querySelector('.last-price, [data-field="last_price"]');
        const pnlEl = row.querySelector('.pnl, [data-field="pnl"]');

        if (symbolEl && qtyEl) {
          const parseNum = (text: string | null | undefined) => parseFloat(text?.replace(/,/g, '') || '0');

          positions.push({
            tradingsymbol: symbolEl.textContent?.trim() || '',
            product: productEl?.textContent?.trim() || '',
            quantity: parseNum(qtyEl.textContent),
            average_price: parseNum(avgEl?.textContent),
            last_price: parseNum(ltpEl?.textContent),
            pnl: parseNum(pnlEl?.textContent),
            m2m: 0,
            unrealised_pnl: 0,
            realised_pnl: 0,
            exchange: '',
            instrument_token: 0
          });
        }
      } catch (err) {
        // Silently skip rows that don't match
      }
    });
  });

  return { positions, indices };
};
