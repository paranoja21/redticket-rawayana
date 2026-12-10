export const BINANCE_PAY_URL =
  'https://app.binance.com/uni-qr/request-to-pay?billOrderId=470361400112603136&billType=request_a_payment';

export const BINANCE_APP_SCHEME_URL =
  'bnc://app.binance.com/uni-qr/request-to-pay?billOrderId=470361400112603136&billType=request_a_payment';

export const BILL_ORDER_ID = '470361400112603136';

export type ZoneId =
  | 'hora-loca'
  | 'bendito'
  | 'conga'
  | 'dame-un-break'
  | 'high';

export type ConcertDateId = '2027-04-02' | '2027-04-03';

export interface ConcertDate {
  id: ConcertDateId;
  shortLabel: string;
  fullLabel: string;
  doorsTime: string;
  showTime: string;
}

export const CONCERT_DATES: ConcertDate[] = [
  {
    id: '2027-04-02',
    shortLabel: '2 de Abril, 2027',
    fullLabel: 'Viernes 2 de Abril de 2027',
    doorsTime: '5:00 PM',
    showTime: '8:30 PM',
  },
  {
    id: '2027-04-03',
    shortLabel: '3 de Abril, 2027',
    fullLabel: 'Sábado 3 de Abril de 2027',
    doorsTime: '5:00 PM',
    showTime: '8:30 PM',
  },
];

export interface StadiumSection {
  id: string;
  name: string;
  zoneId: ZoneId;
  rows: string[];
  seatsPerRow: number;
  isStanding?: boolean;
}

export interface TicketZone {
  id: ZoneId;
  name: string;
  price: number;
  color: string;
  accentTextColor: string;
  badgeTextColor: string;
  subtitle: string;
  viewAngle: string;
  gate: string;
  perks: string[];
  sections: StadiumSection[];
}

export const TICKET_ZONES: TicketZone[] = [
  {
    id: 'hora-loca',
    name: 'Hora Loca',
    price: 200,
    color: '#E6263A',
    accentTextColor: '#FF5C6D',
    badgeTextColor: '#FFFFFF',
    subtitle: 'Laterales VIP junto a la tarima',
    viewAngle: 'Proximidad lateral inmediata al escenario y pasarela',
    gate: 'Acceso VIP Norte · Puertas A y B',
    perks: [
      'Butaca numerada en nivel preferencial VIP',
      'Vista privilegiada a metros de la pasarela T',
      'Carril de ingreso rápido y barras exclusivas',
    ],
    sections: [
      {
        id: 'hl-oeste',
        name: 'Hora Loca Oeste',
        zoneId: 'hora-loca',
        rows: ['A', 'B', 'C', 'D'],
        seatsPerRow: 10,
      },
      {
        id: 'hl-este',
        name: 'Hora Loca Este',
        zoneId: 'hora-loca',
        rows: ['A', 'B', 'C', 'D'],
        seatsPerRow: 10,
      },
    ],
  },
  {
    id: 'bendito',
    name: 'Bendito',
    price: 180,
    color: '#8DB600',
    accentTextColor: '#A9D800',
    badgeTextColor: '#12161B',
    subtitle: 'Grada baja central frente al escenario',
    viewAngle: 'Panorámica frontal directa con acústica optimizada',
    gate: 'Puerta Central Sur · Nivel 1',
    perks: [
      'Asiento numerado en arco frontal inferior',
      'Ángulo frontal simétrico hacia toda la producción',
      'Acceso directo a zona gastronómica nivel 1',
    ],
    sections: [
      {
        id: 'bd-oeste',
        name: 'Bendito 101 Oeste',
        zoneId: 'bendito',
        rows: ['A', 'B', 'C', 'D'],
        seatsPerRow: 10,
      },
      {
        id: 'bd-central',
        name: 'Bendito 102 Central',
        zoneId: 'bendito',
        rows: ['A', 'B', 'C', 'D'],
        seatsPerRow: 12,
      },
      {
        id: 'bd-este',
        name: 'Bendito 103 Este',
        zoneId: 'bendito',
        rows: ['A', 'B', 'C', 'D'],
        seatsPerRow: 10,
      },
    ],
  },
  {
    id: 'conga',
    name: 'Conga',
    price: 120,
    color: '#8D867E',
    accentTextColor: '#C5BEB5',
    badgeTextColor: '#FFFFFF',
    subtitle: 'Cancha central y ruedo de pie',
    viewAngle: 'Inmersión total rodeando la pasarela T',
    gate: 'Acceso Terreno · Túnel Principal',
    perks: [
      'Ubicación en cancha frente al escenario principal',
      'Libertad de movimiento alrededor de la pasarela',
      'Ambiente festivo con barras en perímetro de campo',
    ],
    sections: [
      {
        id: 'cg-norte',
        name: 'Conga Frente Tarima',
        zoneId: 'conga',
        rows: ['P1', 'P2', 'P3', 'P4'],
        seatsPerRow: 10,
        isStanding: true,
      },
      {
        id: 'cg-sur',
        name: 'Conga Campo Sur',
        zoneId: 'conga',
        rows: ['S1', 'S2', 'S3', 'S4'],
        seatsPerRow: 10,
        isStanding: true,
      },
    ],
  },
  {
    id: 'dame-un-break',
    name: 'Dame un Break',
    price: 60,
    color: '#F9C80E',
    accentTextColor: '#F9C80E',
    badgeTextColor: '#12161B',
    subtitle: 'Anillo medio panorámico',
    viewAngle: 'Vista elevada completa del espectáculo de luces',
    gate: 'Rampa Media · Puertas 3 y 4',
    perks: [
      'Butaca numerada en anillo intermedio',
      'Cobertura visual completa de visuales y tarima',
      'Fácil acceso a sanitarios y puntos de hidratación',
    ],
    sections: [
      {
        id: 'db-oeste',
        name: 'Dame un Break 201 Oeste',
        zoneId: 'dame-un-break',
        rows: ['E', 'F', 'G', 'H'],
        seatsPerRow: 10,
      },
      {
        id: 'db-sur',
        name: 'Dame un Break 202 Sur',
        zoneId: 'dame-un-break',
        rows: ['E', 'F', 'G', 'H'],
        seatsPerRow: 12,
      },
      {
        id: 'db-este',
        name: 'Dame un Break 203 Este',
        zoneId: 'dame-un-break',
        rows: ['E', 'F', 'G', 'H'],
        seatsPerRow: 10,
      },
    ],
  },
  {
    id: 'high',
    name: 'High',
    price: 40,
    color: '#F36514',
    accentTextColor: '#FF843D',
    badgeTextColor: '#12161B',
    subtitle: 'Tribuna superior panorámica',
    viewAngle: 'Panorámica abierta de todo el Estadio Monumental',
    gate: 'Nivel Superior · Puertas 5 y 6',
    perks: [
      'Asiento numerado en tribuna superior',
      'Sonido envolvente calibrado para todo el estadio',
      'La entrada más accesible del tour en Caracas',
    ],
    sections: [
      {
        id: 'hg-oeste',
        name: 'High 301 Oeste',
        zoneId: 'high',
        rows: ['J', 'K', 'L', 'M'],
        seatsPerRow: 10,
      },
      {
        id: 'hg-sur',
        name: 'High 302 Sur',
        zoneId: 'high',
        rows: ['J', 'K', 'L', 'M'],
        seatsPerRow: 12,
      },
      {
        id: 'hg-este',
        name: 'High 303 Este',
        zoneId: 'high',
        rows: ['J', 'K', 'L', 'M'],
        seatsPerRow: 10,
      },
    ],
  },
];

export const ZONE_BY_ID: Record<ZoneId, TicketZone> = {
  'hora-loca': TICKET_ZONES[0],
  bendito: TICKET_ZONES[1],
  conga: TICKET_ZONES[2],
  'dame-un-break': TICKET_ZONES[3],
  high: TICKET_ZONES[4],
};

export interface SelectedSeat {
  seatKey: string; // dateId|sectionId|row|seatNumber
  dateId: ConcertDateId;
  zoneId: ZoneId;
  sectionId: string;
  sectionName: string;
  row: string;
  seatNumber: number;
  label: string;
  price: number;
}

export interface IssuedTicketOrder {
  orderId: string;
  createdAt: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  paymentMethod: 'Binance Pay';
  billOrderId: string;
  totalUsd: number;
  seats: SelectedSeat[];
}

export function buildSeatKey(
  dateId: ConcertDateId,
  sectionId: string,
  row: string,
  seatNumber: number,
): string {
  return `${dateId}|${sectionId}|${row}|${seatNumber}`;
}

/**
 * Deterministic baseline occupancy so certain seats appear already sold
 * consistently per date and section.
 */
export function isBaselineOccupied(
  dateId: ConcertDateId,
  sectionId: string,
  rowIdx: number,
  seatNumber: number,
): boolean {
  const seedStr = `${dateId}:${sectionId}:${rowIdx}:${seatNumber}`;
  let hash = 0;
  for (let i = 0; i < seedStr.length; i += 1) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) % 997;
  }
  const threshold = dateId === '2027-04-02' ? 24 : 18;
  return hash % 100 < threshold;
}

export function detectMobilePlatform(): 'ios' | 'android' | 'desktop' {
  if (typeof navigator === 'undefined') return 'desktop';
  const ua = navigator.userAgent || '';
  if (/iPad|iPhone|iPod/i.test(ua)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'desktop';
}
