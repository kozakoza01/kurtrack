import { ExchangeRate, Bureau, ChartDataPoint } from '@/types';

export const mockExchangeRates: ExchangeRate[] = [
  {
    currency: 'EUR',
    buy: 35.20,
    sell: 35.50,
    change: 0.45,
    lastUpdated: new Date(),
  },
  {
    currency: 'USD',
    buy: 32.10,
    sell: 32.40,
    change: 0.30,
    lastUpdated: new Date(),
  },
  {
    currency: 'GBP',
    buy: 41.05,
    sell: 41.45,
    change: -0.15,
    lastUpdated: new Date(),
  },
];

export const mockBureaus: Bureau[] = [
  {
    id: '1',
    name: 'Lefkoşa Döviz',
    latitude: 35.1856,
    longitude: 33.3823,
    rating: 4.3,
    reviewCount: 42,
    address: 'Girne Cad. dit No. 15, Lefkoşa',
    isOpen: true,
    closingTime: '19:00',
    isBestRate: true,
    isTrusted: true,
    phone: '+90 392 228 1234',
  },
  {
    id: '2',
    name: 'Girne Exchange',
    latitude: 35.3381,
    longitude: 33.3191,
    rating: 4.7,
    reviewCount: 89,
    address: 'Kordonboyu, Girne',
    isOpen: true,
    closingTime: '20:00',
    isBestRate: true,
    isTrusted: true,
    phone: '+90 392 815 4567',
  },
  {
    id: '3',
    name: 'Mağusa Döviz',
    latitude: 35.1264,
    longitude: 33.9478,
    rating: 4.1,
    reviewCount: 28,
    address: 'Liman Yolu No. 45, Mağusa',
    isOpen: false,
    openingTime: '09:00',
    isTrusted: false,
    phone: '+90 392 366 7890',
  },
  {
    id: '4',
    name: 'Lapta Exchange',
    latitude: 35.3264,
    longitude: 33.1178,
    rating: 4.5,
    reviewCount: 56,
    address: 'Sahil Cad., Lapta',
    isOpen: true,
    closingTime: '18:00',
    isTrusted: true,
    phone: '+90 392 821 3456',
  },
  {
    id: '5',
    name: 'İskele Döviz',
    latitude: 35.2864,
    longitude: 33.9078,
    rating: 3.9,
    reviewCount: 21,
    address: 'Merkez Mah., İskele',
    isOpen: false,
    openingTime: '09:30',
    isTrusted: false,
    phone: '+90 392 371 2345',
  },
];

export const generateChartData = (days: number = 7): ChartDataPoint[] => {
  const data: ChartDataPoint[] = [];
  const baseValue = 35.20;
  const now = new Date();

  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const randomVariation = (Math.random() - 0.5) * 2;
    data.push({
      date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      value: baseValue + randomVariation,
    });
  }

  return data;
};
