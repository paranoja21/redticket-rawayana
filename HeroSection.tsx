import React, {useState} from 'react';
import {ArrowDownRight, ExternalLink, MapPin, Ticket} from 'lucide-react';
import {
  BINANCE_PAY_URL,
  CONCERT_DATES,
  ConcertDateId,
} from '../data/concertData';

interface HeroSectionProps {
  selectedDate: ConcertDateId;
  onSelectDate: (date: ConcertDateId) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  selectedDate,
  onSelectDate,
}) => {
  const [posterError, setPosterError] = useState(false);

  return (
    <section
      id="inicio"
      className="relative overflow-hidden border-b border-[#F7EED3]/10 bg-gradient-to-b from-[#9E0B0E] via-[#7A090B] to-[#12161B]"
    >
      <div className="mx-auto max-w-[1200px] px-4 py-10 sm:px-6 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left editorial column */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-7">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-medium tracking-wide text-[#F7EED3]/85 sm:text-sm">
                <span>Estadio Monumental Simón Bolívar</span>
                <span aria-hidden="true">·</span>
                <span>Caracas, Venezuela</span>
                <span aria-hidden="true">·</span>
                <span>Taquilla Oficial</span>
              </div>

              <h1 className="font-display text-balance text-5xl leading-[0.95] font-extrabold tracking-tight text-[#F7EED3] sm:text-6xl lg:text-7xl">
                RAWAYANA
                <span className="mt-1 block text-[#F5C400]">
                  ¿Dónde es el after? Tour
                </span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-[#F7EED3]/90 sm:text-lg">
                Dos noches históricas en Caracas: 2 y 3 de abril de 2027. Elige
                tu localidad en el mapa interactivo del estadio, selecciona tus
                asientos exactos y completa tu pago directamente en Binance Pay.
              </p>

              {/* Concert Date Segmented Control */}
              <div className="pt-1">
                <p className="mb-2 text-xs font-semibold tracking-wide text-[#F7EED3]/75">
                  Selecciona la fecha del concierto
                </p>
                <div
                  role="group"
                  aria-label="Fecha del concierto"
                  className="inline-flex w-full flex-col gap-1.5 rounded-xl bg-[#12161B]/65 p-1.5 sm:w-auto sm:flex-row"
                >
                  {CONCERT_DATES.map((date) => {
                    const active = date.id === selectedDate;
                    return (
                      <button
                        key={date.id}
                        type="button"
                        onClick={() => onSelectDate(date.id)}
                        aria-pressed={active}
                        className={`min-h-[44px] cursor-pointer rounded-lg px-4 py-2 text-left transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C400] ${
                          active
                            ? 'bg-[#F5C400] text-[#12161B]'
                            : 'text-[#F7EED3]/85 hover:bg-[#F7EED3]/10 hover:text-[#F7EED3]'
                        }`}
                      >
                        <span className="block text-sm font-bold">
                          {date.shortLabel}
                        </span>
                        <span
                          className={`block text-[11px] ${
                            active ? 'text-[#12161B]/80' : 'text-[#F7EED3]/60'
                          }`}
                        >
                          Puertas {date.doorsTime} · Show {date.showTime}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Action row + Venue quick info */}
            <div className="space-y-5 pt-2">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#asientos"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#F5C400] px-6 py-3 text-sm font-bold text-[#12161B] transition-transform duration-150 hover:bg-[#FFD32C] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C400]"
                >
                  <Ticket className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Seleccionar Asientos</span>
                </a>
                <a
                  href="#entradas"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#F7EED3]/35 bg-[#12161B]/45 px-5 py-3 text-sm font-semibold text-[#F7EED3] transition-colors duration-150 hover:border-[#F5C400] hover:text-[#F5C400] whitespace-nowrap shrink-0"
                >
                  <span>Ver Precios</span>
                  <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
                <a
                  href={BINANCE_PAY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#F5C400]/50 bg-[#12161B]/75 px-5 py-3 text-sm font-semibold text-[#F5C400] transition-colors duration-150 hover:bg-[#F5C400]/15 whitespace-nowrap shrink-0"
                >
                  <span>Pagar en Binance</span>
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#F7EED3]/15 pt-4 text-xs text-[#F7EED3]/80 sm:text-sm">
                <a
                  href="#mapa-estadio"
                  className="inline-flex items-center gap-1.5 hover:text-[#F5C400] transition-colors"
                >
                  <MapPin className="h-4 w-4 text-[#F5C400] shrink-0" aria-hidden="true" />
                  <span>La Rinconada, Caracas · Mapa interactivo disponible</span>
                </a>
                <span className="tabular-nums font-mono text-xs text-[#F7EED3]/70">
                  Desde $40 hasta $200 USD
                </span>
              </div>
            </div>
          </div>

          {/* Right Poster Showcase Column */}
          <div className="flex items-stretch justify-center lg:col-span-5">
            <div className="relative flex w-full max-w-[440px] flex-col overflow-hidden rounded-xl border border-[#F7EED3]/20 bg-[#14191F] shadow-2xl lg:max-w-none">
              {!posterError ? (
                <img
                  src="/assets/aistudio/image_e8cfabea.png"
                  alt="Afiche oficial de Rawayana ¿Dónde es el after? Tour en Venezuela — 2 y 3 de abril de 2027 en el Estadio Monumental Simón Bolívar, Caracas"
                  referrerPolicy="no-referrer"
                  onError={() => setPosterError(true)}
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <div className="flex h-full min-h-[380px] flex-col items-center justify-center bg-[#9E0B0E] p-8 text-center">
                  <p className="font-display text-4xl font-extrabold text-[#F5C400]">
                    RAWAYANA
                  </p>
                  <p className="mt-2 text-lg font-bold text-[#F7EED3]">
                    ¿Dónde es el after? Tour
                  </p>
                  <p className="mt-4 text-sm text-[#F7EED3]/80">
                    2 y 3 de Abril de 2027 · Estadio Monumental Simón Bolívar
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
