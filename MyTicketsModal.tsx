import React from 'react';
import {Printer, Ticket, X} from 'lucide-react';
import {
  CONCERT_DATES,
  IssuedTicketOrder,
  ZONE_BY_ID,
} from '../data/concertData';

interface MyTicketsModalProps {
  isOpen: boolean;
  orders: IssuedTicketOrder[];
  onClose: () => void;
}

export const MyTicketsModal: React.FC<MyTicketsModalProps> = ({
  isOpen,
  orders,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="my-tickets-title"
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#F7EED3]/20 bg-[#12161B] text-[#F7EED3] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#F7EED3]/15 px-5 py-4">
          <div>
            <h2
              id="my-tickets-title"
              className="font-display text-2xl font-extrabold text-[#F5C400]"
            >
              Mis Boletos Digitales
            </h2>
            <p className="text-xs text-[#F7EED3]/70">
              Pases guardados localmente para Estadio Monumental Simón Bolívar
            </p>
          </div>
          <div className="flex items-center gap-2">
            {orders.length > 0 && (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#F7EED3]/20 px-3 py-1.5 text-xs font-semibold text-[#F7EED3] hover:border-[#F5C400] hover:text-[#F5C400]"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Imprimir</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar mis boletos"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#F7EED3]/20 text-[#F7EED3] hover:border-[#F5C400]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {orders.length === 0 ? (
            <div className="rounded-xl border border-[#F7EED3]/15 bg-[#1A2027] p-8 text-center">
              <Ticket
                className="mx-auto h-10 w-10 text-[#F5C400]"
                aria-hidden="true"
              />
              <p className="mt-3 text-base font-bold text-[#F7EED3]">
                Aún no tienes boletos emitidos
              </p>
              <p className="mt-1 text-sm text-[#F7EED3]/70">
                Elige tus asientos en el mapa del estadio y confirma tu pago en
                la pasarela de Binance Pay para generar tus entradas.
              </p>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.orderId}
                className="space-y-3 rounded-xl border border-[#F7EED3]/15 bg-[#1A2027] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F7EED3]/10 pb-3 text-xs">
                  <div>
                    <span className="font-mono font-bold text-[#F5C400]">
                      Orden {order.orderId}
                    </span>
                    <span className="mx-2 text-[#F7EED3]/40">·</span>
                    <span className="text-[#F7EED3]/85">{order.buyerName}</span>
                  </div>
                  <span className="font-mono font-bold tabular-nums text-[#F7EED3]">
                    ${order.totalUsd} USD · Binance Pay
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {order.seats.map((seat) => {
                    const zone = ZONE_BY_ID[seat.zoneId];
                    const dateObj =
                      CONCERT_DATES.find((d) => d.id === seat.dateId) ??
                      CONCERT_DATES[0];

                    return (
                      <div
                        key={seat.seatKey}
                        className="overflow-hidden rounded-lg border border-[#F7EED3]/20 bg-[#F7EED3] text-[#12161B]"
                      >
                        <div
                          className="flex items-center justify-between px-3 py-2 text-xs font-extrabold uppercase"
                          style={{
                            backgroundColor: zone.color,
                            color: zone.badgeTextColor,
                          }}
                        >
                          <span>{zone.name}</span>
                          <span className="font-mono tabular-nums">
                            ${seat.price} USD
                          </span>
                        </div>
                        <div className="space-y-1 p-3 text-xs">
                          <p className="font-display text-base font-extrabold">
                            RAWAYANA · ¿Dónde es el after? Tour
                          </p>
                          <p className="font-semibold text-[#12161B]/80">
                            {dateObj.fullLabel} · {dateObj.showTime}
                          </p>
                          <p className="text-[#12161B]/75">{seat.sectionName}</p>
                          <div className="mt-2 flex items-center justify-between border-t border-[#12161B]/15 pt-2 font-mono font-bold">
                            <span>ASIENTO: {seat.label}</span>
                            <span className="text-[11px] text-[#9E0B0E]">
                              REF {order.billOrderId.slice(-6)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
