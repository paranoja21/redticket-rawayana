import {useCallback, useEffect, useMemo, useState} from 'react';
import {
  BILL_ORDER_ID,
  BINANCE_PAY_URL,
  ConcertDateId,
  IssuedTicketOrder,
  SelectedSeat,
  ZONE_BY_ID,
  ZoneId,
} from './data/concertData';
import {Header} from './components/Header';
import {HeroSection} from './components/HeroSection';
import {TicketTiers} from './components/TicketTiers';
import {StadiumMap} from './components/StadiumMap';
import {VenueGoogleMap} from './components/VenueGoogleMap';
import {CheckoutDrawer} from './components/CheckoutDrawer';
import {MyTicketsModal} from './components/MyTicketsModal';

const CART_STORAGE_KEY = 'rawayana_cart_v1';
const ORDERS_STORAGE_KEY = 'rawayana_tickets_v1';

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  const [selectedDate, setSelectedDate] = useState<ConcertDateId>('2027-04-02');
  const [activeZoneId, setActiveZoneId] = useState<ZoneId>('hora-loca');
  const [activeSectionId, setActiveSectionId] = useState<string>('hl-oeste');

  const [selectedSeats, setSelectedSeats] = useState<SelectedSeat[]>(() =>
    loadStoredJson<SelectedSeat[]>(CART_STORAGE_KEY, []),
  );
  const [orders, setOrders] = useState<IssuedTicketOrder[]>(() =>
    loadStoredJson<IssuedTicketOrder[]>(ORDERS_STORAGE_KEY, []),
  );

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [ticketsOpen, setTicketsOpen] = useState(false);

  // Listen for Google Maps Platform Demo Key quota events
  useEffect(() => {
    const handler = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(selectedSeats));
    } catch {
      // Ignore storage quota errors
    }
  }, [selectedSeats]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  const purchasedSeatKeys = useMemo(() => {
    const map: Record<string, boolean> = {};
    orders.forEach((order) => {
      order.seats.forEach((seat) => {
        map[seat.seatKey] = true;
      });
    });
    return map;
  }, [orders]);

  const totalIssuedTickets = useMemo(
    () => orders.reduce((acc, o) => acc + o.seats.length, 0),
    [orders],
  );

  const handleSelectZoneAndSection = useCallback(
    (zoneId: ZoneId, sectionId: string) => {
      setActiveZoneId(zoneId);
      setActiveSectionId(sectionId);
    },
    [],
  );

  const handleSelectZoneFromTiers = useCallback((zoneId: ZoneId) => {
    const firstSec = ZONE_BY_ID[zoneId].sections[0].id;
    setActiveZoneId(zoneId);
    setActiveSectionId(firstSec);
    const el = document.getElementById('asientos');
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    }
  }, []);

  const handleToggleSeat = useCallback((seat: SelectedSeat) => {
    setSelectedSeats((prev) => {
      const exists = prev.some((s) => s.seatKey === seat.seatKey);
      if (exists) {
        return prev.filter((s) => s.seatKey !== seat.seatKey);
      }
      return [...prev, seat];
    });
  }, []);

  const handleConfirmOrder = useCallback(
    (buyer: {name: string; email: string; phone: string}) => {
      if (selectedSeats.length === 0) return;
      const totalUsd = selectedSeats.reduce((sum, s) => sum + s.price, 0);
      const newOrder: IssuedTicketOrder = {
        orderId: `RW-${Date.now().toString(36).toUpperCase()}`,
        createdAt: new Date().toISOString(),
        buyerName: buyer.name,
        buyerEmail: buyer.email,
        buyerPhone: buyer.phone,
        paymentMethod: 'Binance Pay',
        billOrderId: BILL_ORDER_ID,
        totalUsd,
        seats: selectedSeats,
      };
      setOrders((prev) => [newOrder, ...prev]);
      setSelectedSeats([]);
      setCheckoutOpen(false);
      setTicketsOpen(true);
    },
    [selectedSeats],
  );

  return (
    <div className="min-h-screen bg-[#12161B] text-[#F7EED3]">
      {gmpQuotaExceeded && (
        <div className="sticky top-0 z-50 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-sm md:text-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-amber-950 underline hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Header
        cartCount={selectedSeats.length}
        ticketsCount={totalIssuedTickets}
        onOpenCheckout={() => setCheckoutOpen(true)}
        onOpenMyTickets={() => setTicketsOpen(true)}
      />

      <main>
        <HeroSection
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
        />

        <TicketTiers
          selectedDate={selectedDate}
          activeZoneId={activeZoneId}
          purchasedSeatKeys={purchasedSeatKeys}
          onSelectZoneForSeats={handleSelectZoneFromTiers}
        />

        <StadiumMap
          selectedDate={selectedDate}
          activeZoneId={activeZoneId}
          activeSectionId={activeSectionId}
          selectedSeats={selectedSeats}
          purchasedSeatKeys={purchasedSeatKeys}
          onSelectZoneAndSection={handleSelectZoneAndSection}
          onToggleSeat={handleToggleSeat}
          onClearCart={() => setSelectedSeats([])}
          onOpenCheckout={() => setCheckoutOpen(true)}
        />

        <VenueGoogleMap />
      </main>

      <footer className="bg-[#0D1014] py-10 text-xs text-[#F7EED3]/65">
        <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
          <div className="space-y-1">
            <p className="font-display text-base font-extrabold text-[#F5C400]">
              RAWAYANA EN VENEZUELA · 2 Y 3 DE ABRIL DE 2027
            </p>
            <p>
              Estadio Monumental Simón Bolívar, Caracas · Pagos procesados vía
              Binance Pay.
            </p>
            <p className="text-[11px] text-[#F7EED3]/45">
              Mapas y rutas integrados con Google Maps Platform. Sujeto a los
              Términos de Uso de Google Maps.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="#entradas"
              className="hover:text-[#F5C400] transition-colors"
            >
              Entradas
            </a>
            <a
              href="#asientos"
              className="hover:text-[#F5C400] transition-colors"
            >
              Asientos
            </a>
            <a
              href="#mapa-estadio"
              className="hover:text-[#F5C400] transition-colors"
            >
              Cómo Llegar
            </a>
            <a
              href={BINANCE_PAY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#F5C400] hover:underline"
            >
              Binance Pay Directo
            </a>
          </div>
        </div>
      </footer>

      <CheckoutDrawer
        isOpen={checkoutOpen}
        selectedDate={selectedDate}
        selectedSeats={selectedSeats}
        onClose={() => setCheckoutOpen(false)}
        onRemoveSeat={handleToggleSeat}
        onQuickSelectZone={handleSelectZoneFromTiers}
        onConfirmOrder={handleConfirmOrder}
      />

      <MyTicketsModal
        isOpen={ticketsOpen}
        orders={orders}
        onClose={() => setTicketsOpen(false)}
      />
    </div>
  );
}
