import React, {useMemo, useState} from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  ShieldCheck,
  Smartphone,
  Ticket,
  Trash2,
  X,
} from 'lucide-react';
import {
  BILL_ORDER_ID,
  BINANCE_APP_SCHEME_URL,
  BINANCE_PAY_URL,
  CONCERT_DATES,
  ConcertDateId,
  SelectedSeat,
  TICKET_ZONES,
  ZoneId,
  detectMobilePlatform,
} from '../data/concertData';

interface CheckoutDrawerProps {
  isOpen: boolean;
  selectedDate: ConcertDateId;
  selectedSeats: SelectedSeat[];
  onClose: () => void;
  onRemoveSeat: (seat: SelectedSeat) => void;
  onQuickSelectZone: (zoneId: ZoneId) => void;
  onConfirmOrder: (buyer: {
    name: string;
    email: string;
    phone: string;
  }) => void;
}

export const CheckoutDrawer: React.FC<CheckoutDrawerProps> = ({
  isOpen,
  selectedDate,
  selectedSeats,
  onClose,
  onRemoveSeat,
  onQuickSelectZone,
  onConfirmOrder,
}) => {
  const [buyerName, setBuyerName] = useState('');
  const [buyerEmail, setBuyerEmail] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [copied, setCopied] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const platform = useMemo(() => detectMobilePlatform(), []);
  const subtotal = selectedSeats.reduce((sum, s) => sum + s.price, 0);
  const dateObj =
    CONCERT_DATES.find((d) => d.id === selectedDate) ?? CONCERT_DATES[0];

  if (!isOpen) return null;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(BINANCE_PAY_URL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleConfirmSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSeats.length === 0) {
      setFormError('Selecciona al menos un asiento o entrada antes de emitir.');
      return;
    }
    if (!buyerName.trim() || !buyerEmail.trim()) {
      setFormError('Ingresa tu nombre completo y correo para emitir tus boletos.');
      return;
    }
    setFormError(null);
    onConfirmOrder({
      name: buyerName.trim(),
      email: buyerEmail.trim(),
      phone: buyerPhone.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-drawer-title"
    >
      <div className="flex h-full w-full max-w-lg flex-col border-l border-[#F7EED3]/15 bg-[#12161B] text-[#F7EED3] shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#F7EED3]/15 px-5 py-4">
          <div>
            <h2
              id="checkout-drawer-title"
              className="font-display text-2xl font-extrabold tracking-tight text-[#F5C400]"
            >
              Pasarela de Pago · Binance Pay
            </h2>
            <p className="text-xs text-[#F7EED3]/70">
              {dateObj.fullLabel} · Estadio Monumental Simón Bolívar
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar pasarela de pago"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#F7EED3]/20 text-[#F7EED3] hover:border-[#F5C400] hover:text-[#F5C400]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Selected Seats List */}
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-bold tracking-wide text-[#F7EED3]/80 uppercase">
                Entradas Seleccionadas ({selectedSeats.length})
              </h3>
              <span className="font-mono text-sm font-bold tabular-nums text-[#F5C400]">
                Total: ${subtotal} USD
              </span>
            </div>

            {selectedSeats.length === 0 ? (
              <div className="rounded-xl border border-[#F7EED3]/15 bg-[#1A2027] p-4">
                <p className="text-sm text-[#F7EED3]/80">
                  Aún no has seleccionado asientos en el mapa. Elige una
                  localidad para seleccionar asientos o paga directo en Binance:
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {TICKET_ZONES.map((z) => (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => {
                        onQuickSelectZone(z.id);
                        onClose();
                      }}
                      className="flex cursor-pointer items-center justify-between rounded-lg border border-[#F7EED3]/15 bg-[#12161B] px-3 py-2 text-xs font-semibold hover:border-[#F5C400]"
                    >
                      <span>{z.name}</span>
                      <span className="font-mono text-[#F5C400] tabular-nums">
                        ${z.price}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <ul className="space-y-2">
                {selectedSeats.map((seat) => (
                  <li
                    key={seat.seatKey}
                    className="flex items-center justify-between gap-3 rounded-lg border border-[#F7EED3]/15 bg-[#1A2027] px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#F7EED3]">
                        {seat.sectionName}
                      </p>
                      <p className="text-xs text-[#F7EED3]/70">
                        Asiento{' '}
                        <span className="font-mono font-bold text-[#F5C400] tabular-nums">
                          {seat.label}
                        </span>{' '}
                        · {dateObj.shortLabel}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-sm font-bold tabular-nums text-[#F7EED3]">
                        ${seat.price}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveSeat(seat)}
                        aria-label={`Quitar asiento ${seat.label}`}
                        className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md text-[#F7EED3]/50 hover:bg-[#E6263A]/15 hover:text-[#FF5C6D]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Direct Binance Pay Module (PC, Android & iOS) */}
          <div className="rounded-xl border border-[#F5C400]/45 bg-[#1A2027] p-4 space-y-3.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#F5C400]">
                  Paso 1 · Pago directo en Binance Pay
                </p>
                <p className="mt-0.5 text-sm font-bold text-[#F7EED3]">
                  Orden #{BILL_ORDER_ID}
                </p>
              </div>
              <ShieldCheck
                className="h-5 w-5 shrink-0 text-[#F5C400]"
                aria-hidden="true"
              />
            </div>

            <p className="text-xs leading-relaxed text-[#F7EED3]/75">
              {platform === 'ios' || platform === 'android'
                ? 'En tu teléfono, el enlace abre directamente la aplicación oficial de Binance para autorizar el pago.'
                : 'En PC abre Binance Pay en una nueva pestaña; en iOS y Android redirige directamente a la app oficial de Binance.'}
            </p>

            {/* Primary Universal Binance Link */}
            <a
              href={BINANCE_PAY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#F5C400] px-4 py-3 text-sm font-extrabold text-[#12161B] transition-colors hover:bg-[#FFD32C] whitespace-nowrap shrink-0"
            >
              <span className="tabular-nums">
                {subtotal > 0
                  ? `Pagar $${subtotal} USD en Binance Pay`
                  : 'Abrir Binance Pay'}
              </span>
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>

            {/* Mobile Deep Link & Copy Link */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <a
                href={BINANCE_APP_SCHEME_URL}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#F7EED3]/20 bg-[#12161B] px-3 py-2 text-xs font-semibold text-[#F7EED3] hover:border-[#F5C400] hover:text-[#F5C400] whitespace-nowrap"
              >
                <Smartphone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Abrir App Binance</span>
              </a>

              <button
                type="button"
                onClick={() => void handleCopyLink()}
                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#F7EED3]/20 bg-[#12161B] px-3 py-2 text-xs font-semibold text-[#F7EED3] hover:border-[#F5C400] hover:text-[#F5C400] whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <Check
                      className="h-3.5 w-3.5 shrink-0 text-[#8DB600]"
                      aria-hidden="true"
                    />
                    <span>Enlace copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Copiar enlace de pago</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Buyer Information & Ticket Issuance Form */}
          <form
            id="ticket-issue-form"
            onSubmit={handleConfirmSubmit}
            className="space-y-3 rounded-xl border border-[#F7EED3]/12 bg-[#1A2027] p-4"
          >
            <p className="text-xs font-semibold text-[#F5C400]">
              Paso 2 · Datos del titular para emitir entradas
            </p>

            <div>
              <label
                htmlFor="buyer-name"
                className="mb-1 block text-xs font-medium text-[#F7EED3]/80"
              >
                Nombre completo
              </label>
              <input
                id="buyer-name"
                type="text"
                required
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="Ej. María Fernanda Pérez"
                className="min-h-[42px] w-full rounded-lg border border-[#F7EED3]/20 bg-[#12161B] px-3 py-2 text-sm text-[#F7EED3] placeholder:text-[#F7EED3]/35 focus:border-[#F5C400] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="buyer-email"
                className="mb-1 block text-xs font-medium text-[#F7EED3]/80"
              >
                Correo electrónico
              </label>
              <input
                id="buyer-email"
                type="email"
                required
                value={buyerEmail}
                onChange={(e) => setBuyerEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
                className="min-h-[42px] w-full rounded-lg border border-[#F7EED3]/20 bg-[#12161B] px-3 py-2 text-sm text-[#F7EED3] placeholder:text-[#F7EED3]/35 focus:border-[#F5C400] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="buyer-phone"
                className="mb-1 block text-xs font-medium text-[#F7EED3]/80"
              >
                Teléfono / WhatsApp (opcional)
              </label>
              <input
                id="buyer-phone"
                type="tel"
                value={buyerPhone}
                onChange={(e) => setBuyerPhone(e.target.value)}
                placeholder="+58 412 000 0000"
                className="min-h-[42px] w-full rounded-lg border border-[#F7EED3]/20 bg-[#12161B] px-3 py-2 text-sm text-[#F7EED3] placeholder:text-[#F7EED3]/35 focus:border-[#F5C400] focus:outline-none"
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs font-medium text-[#FF5C6D]">
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={selectedSeats.length === 0}
              className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#F7EED3]/30 bg-[#F7EED3] px-4 py-2.5 text-sm font-extrabold text-[#12161B] transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Ticket className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Ya pagué en Binance · Emitir Mis Boletos</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
