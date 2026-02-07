export type Currency = 'TL' | 'EUR' | 'USD' | 'GBP';

export interface ExchangeRate {
  currency: Currency;
  buy: number;
  sell: number;
  change: number;
  lastUpdated: Date;
}

export interface Bureau {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  rating: number;
  reviewCount: number;
  address: string;
  isOpen: boolean;
  openingTime?: string;
  closingTime?: string;
  isBestRate?: boolean;
  isTrusted?: boolean;
  phone?: string;
  distance?: number;
}

export interface CurrencyAlarm {
  id: string;
  currency: Currency;
  targetRate: number;
  direction: 'rises' | 'falls';
  isActive: boolean;
  createdAt: Date;
}

export interface Calculation {
  id: string;
  fromCurrency: Currency;
  toCurrency: Currency;
  fromAmount: number;
  toAmount: number;
  timestamp: Date;
}

export interface ChartDataPoint {
  date: string;
  value: number;
}
