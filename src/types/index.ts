export type MessageType = 'POSITION_UPDATE' | 'KITE_READY' | 'GET_POSITIONS';

export interface Message<T = any> {
  type: MessageType;
  payload?: T;
}

export interface Position {
  tradingsymbol: string;
  exchange: string;
  quantity: number;
  average_price: number;
  last_price: number;
  pnl: number;
  m2m: number;
  unrealised_pnl: number;
  realised_pnl: number;
  instrument_token: number;
  product: string;
  delta?: number;
  iv?: number;
}

export type Indices = Record<string, number>;

export interface KiteData {
  positions: Position[];
  timestamp: number;
}
