import React from 'react';
import {Armchair, ExternalLink} from 'lucide-react';
import {
  BINANCE_PAY_URL,
  CONCERT_DATES,
  ConcertDateId,
  TICKET_ZONES,
  ZoneId,
  isBaselineOccupied,
} from '../data/concertData';

interface TicketTiersProps {
  selectedDate: ConcertDateId;
  activeZoneId: ZoneId;
  purchasedSeatKeys: Record<string, boolean>;
  onSelectZoneForSeats: (zoneId: ZoneId) => void;
}

export const TicketTiers: React.FC<TicketTiersProps> = ({
  selectedDate,
  activeZoneId,
  purchasedSeatKeys,
  onSelectZoneForSeats,
}) => {
  const dateObj =
    CONCERT_DATES.find((d) => d.id === selectedDate) ?? CONCERT_DATES[0];

  const getAvailableCount = (zoneId: ZoneId): number => {
    const zone = TICKET_ZONES.find((z) => z.id === zoneId);
    if (!zone) return 0;
    let available = 0;
    zone.sections.forEach((sec) => {
      sec.rows.forEach((row, rIdx) => {
        for (let num = 1; num <= sec.seatsPerRow; num += 1) {
          const key = `${selectedDate}|${sec.id}|${row}|${num}`;
          if (
            !isBaselineOccupied(selectedDate, sec.id, rIdx, num) &&
            !purchasedSeatKeys[key]
          ) {
            available += 1;
          }
        }
      });
    });
    return available;
  };

  return (
    <section
      id="entradas"
      className="border-b border-[#F7EED3]/10 bg-[#12161B] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#F5C400]">
              Precios Oficiales · {dateObj.fullLabel}
            </p>
            <h2 className="font-display mt-1 text-3xl font-extrabold tracking-tight text-[#F7EED3] sm:text-4xl">
              Entradas por Localidad
            </h2>
          </div>
          <p className="max-w-md text-sm text-[#F7EED3]/75">
            Cada botón de compra enlaza directamente con la pasarela Binance
            Pay, compatible con PC, Android e iOS. También puedes elegir tu
            asiento exacto en el mapa.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {TICKET_ZONES.map((zone) => {
            const isSelected = zone.id === activeZoneId;
            const available = getAvailableCount(zone.id);

            return (
              <article
                key={zone.id}
                className={`flex flex-col justify-between rounded-xl border bg-[#1A2027] p-6 transition-transform duration-150 hover:-translate-y-0.5 ${
                  isSelected
                    ? 'border-[#F5C400] shadow-[0_8px_24px_rgba(245,196,0,0.12)]'
                    : 'border-[#F7EED3]/12'
                }`}
              >
                <div>
                  {/* Poster-style ticket header bar */}
                  <div className="flex items-center justify-between gap-3 rounded-lg bg-[#F7EED3] px-4 py-2.5 text-[#12161B]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-[#12161B]/30"
                        style={{backgroundColor: zone.color}}
                        aria-hidden="true"
                      />
                      <h3 className="font-display truncate text-xl font-extrabold tracking-tight uppercase">
                        {zone.name}
                      </h3>
                    </div>
                    <span className="font-mono text-xl font-bold tabular-nums shrink-0">
                      ${zone.price}
                    </span>
                  </div>

                  {/* Subtitle & availability */}
                  <div className="mt-4 flex items-center justify-between gap-2 text-xs text-[#F7EED3]/75">
                    <span>{zone.subtitle}</span>
                    <span className="font-mono tabular-nums text-[#F5C400] shrink-0">
                      {available} disp.
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-[#F7EED3]/60">{zone.gate}</p>

                  <ul className="mt-4 space-y-2 border-t border-[#F7EED3]/10 pt-4 text-sm text-[#F7EED3]/85">
                    {zone.perks.map((perk) => (
                      <li key={perk} className="flex items-start gap-2">
                        <span
                          className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                          style={{backgroundColor: zone.color}}
                          aria-hidden="true"
                        />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Actions: Direct Binance Pay button + Select Seats button */}
                <div className="mt-6 flex flex-col gap-2.5 pt-2">
                  <a
                    href={BINANCE_PAY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#F5C400] px-4 py-2.5 text-sm font-bold text-[#12161B] transition-colors duration-150 hover:bg-[#FFD32C] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C400]"
                  >
                    <span className="tabular-nums">
                      Pagar {zone.name} · ${zone.price}
                    </span>
                    <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => onSelectZoneForSeats(zone.id)}
                    className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#F7EED3]/20 bg-[#12161B]/60 px-4 py-2.5 text-sm font-semibold text-[#F7EED3] transition-colors duration-150 hover:border-[#F5C400] hover:text-[#F5C400] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C400]"
                  >
                    <Armchair className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Elegir Asientos en Mapa</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
