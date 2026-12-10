import React, {useMemo, useState} from 'react';
import {
  Check,
  ExternalLink,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  BINANCE_PAY_URL,
  CONCERT_DATES,
  ConcertDateId,
  SelectedSeat,
  TICKET_ZONES,
  ZONE_BY_ID,
  ZoneId,
  buildSeatKey,
  isBaselineOccupied,
} from '../data/concertData';

interface StadiumMapProps {
  selectedDate: ConcertDateId;
  activeZoneId: ZoneId;
  activeSectionId: string;
  selectedSeats: SelectedSeat[];
  purchasedSeatKeys: Record<string, boolean>;
  onSelectZoneAndSection: (zoneId: ZoneId, sectionId: string) => void;
  onToggleSeat: (seat: SelectedSeat) => void;
  onClearCart: () => void;
  onOpenCheckout: () => void;
}

/** Polar to SVG cartesian helper (angle 0 = top/north, clockwise) */
function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

/** SVG annular sector path from startAngle to endAngle (in degrees, clockwise from 12 o'clock) */
function describeArcSector(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startDeg: number,
  endDeg: number,
): string {
  const p1 = polar(cx, cy, outerR, startDeg);
  const p2 = polar(cx, cy, outerR, endDeg);
  const p3 = polar(cx, cy, innerR, endDeg);
  const p4 = polar(cx, cy, innerR, startDeg);
  const largeArc = Math.abs(endDeg - startDeg) > 180 ? 1 : 0;

  return [
    `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`,
    `A ${outerR} ${outerR} 0 ${largeArc} 1 ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`,
    `L ${p3.x.toFixed(1)} ${p3.y.toFixed(1)}`,
    `A ${innerR} ${innerR} 0 ${largeArc} 0 ${p4.x.toFixed(1)} ${p4.y.toFixed(1)}`,
    'Z',
  ].join(' ');
}

interface SvgSectionShape {
  sectionId: string;
  zoneId: ZoneId;
  label: string;
  path: string;
}

export const StadiumMap: React.FC<StadiumMapProps> = ({
  selectedDate,
  activeZoneId,
  activeSectionId,
  selectedSeats,
  purchasedSeatKeys,
  onSelectZoneAndSection,
  onToggleSeat,
  onClearCart,
  onOpenCheckout,
}) => {
  const [zoom, setZoom] = useState(1);
  const [hoveredSection, setHoveredSection] = useState<string | null>(null);

  const activeZone = ZONE_BY_ID[activeZoneId];
  const activeSection =
    activeZone.sections.find((s) => s.id === activeSectionId) ??
    activeZone.sections[0];

  const dateObj =
    CONCERT_DATES.find((d) => d.id === selectedDate) ?? CONCERT_DATES[0];

  const selectedKeyLookup = useMemo(() => {
    const map: Record<string, boolean> = {};
    selectedSeats.forEach((s) => {
      map[s.seatKey] = true;
    });
    return map;
  }, [selectedSeats]);

  // Stadium SVG geometry centered at (210, 148)
  const cx = 210;
  const cy = 145;

  const svgSections: SvgSectionShape[] = useMemo(
    () => [
      // HIGH (Outer orange ring: r 150 -> 182, angles 100 -> 260)
      {
        sectionId: 'hg-este',
        zoneId: 'high',
        label: 'High 303 Este ($40)',
        path: describeArcSector(cx, cy, 150, 182, 98, 150),
      },
      {
        sectionId: 'hg-sur',
        zoneId: 'high',
        label: 'High 302 Sur ($40)',
        path: describeArcSector(cx, cy, 150, 182, 152, 208),
      },
      {
        sectionId: 'hg-oeste',
        zoneId: 'high',
        label: 'High 301 Oeste ($40)',
        path: describeArcSector(cx, cy, 150, 182, 210, 262),
      },

      // DAME UN BREAK (Middle golden ring: r 124 -> 146, angles 98 -> 262)
      {
        sectionId: 'db-este',
        zoneId: 'dame-un-break',
        label: 'Dame un Break 203 Este ($60)',
        path: describeArcSector(cx, cy, 124, 146, 98, 150),
      },
      {
        sectionId: 'db-sur',
        zoneId: 'dame-un-break',
        label: 'Dame un Break 202 Sur ($60)',
        path: describeArcSector(cx, cy, 124, 146, 152, 208),
      },
      {
        sectionId: 'db-oeste',
        zoneId: 'dame-un-break',
        label: 'Dame un Break 201 Oeste ($60)',
        path: describeArcSector(cx, cy, 124, 146, 210, 262),
      },

      // HORA LOCA (VIP flanking wings: r 72 -> 118, left & right sides)
      {
        sectionId: 'hl-este',
        zoneId: 'hora-loca',
        label: 'Hora Loca Este ($200)',
        path: describeArcSector(cx, cy, 74, 118, 96, 138),
      },
      {
        sectionId: 'hl-oeste',
        zoneId: 'hora-loca',
        label: 'Hora Loca Oeste ($200)',
        path: describeArcSector(cx, cy, 74, 118, 222, 264),
      },

      // BENDITO (Lower central olive arc: r 74 -> 118, bottom 140 -> 220)
      {
        sectionId: 'bd-este',
        zoneId: 'bendito',
        label: 'Bendito 103 Este ($180)',
        path: describeArcSector(cx, cy, 74, 118, 140, 165),
      },
      {
        sectionId: 'bd-central',
        zoneId: 'bendito',
        label: 'Bendito 102 Central ($180)',
        path: describeArcSector(cx, cy, 74, 118, 167, 193),
      },
      {
        sectionId: 'bd-oeste',
        zoneId: 'bendito',
        label: 'Bendito 101 Oeste ($180)',
        path: describeArcSector(cx, cy, 74, 118, 195, 220),
      },
    ],
    [],
  );

  // Quick standing-pit stepper for Conga or quick-add 1 seat
  const handleQuickCongaAdjust = (delta: number) => {
    const congaSeats = selectedSeats.filter(
      (s) => s.zoneId === 'conga' && s.dateId === selectedDate,
    );
    if (delta < 0 && congaSeats.length > 0) {
      onToggleSeat(congaSeats[congaSeats.length - 1]);
      return;
    }
    if (delta > 0) {
      const sec = ZONE_BY_ID.conga.sections[0];
      for (let rIdx = 0; rIdx < sec.rows.length; rIdx += 1) {
        const row = sec.rows[rIdx];
        for (let num = 1; num <= sec.seatsPerRow; num += 1) {
          const seatKey = buildSeatKey(selectedDate, sec.id, row, num);
          if (
            !isBaselineOccupied(selectedDate, sec.id, rIdx, num) &&
            !purchasedSeatKeys[seatKey] &&
            !selectedKeyLookup[seatKey]
          ) {
            onToggleSeat({
              seatKey,
              dateId: selectedDate,
              zoneId: 'conga',
              sectionId: sec.id,
              sectionName: sec.name,
              row,
              seatNumber: num,
              label: `${row}-${num}`,
              price: ZONE_BY_ID.conga.price,
            });
            return;
          }
        }
      }
    }
  };

  const subtotal = selectedSeats.reduce((sum, s) => sum + s.price, 0);

  const congaSelectedCount = selectedSeats.filter(
    (s) => s.zoneId === 'conga' && s.dateId === selectedDate,
  ).length;

  return (
    <section
      id="asientos"
      className="border-b border-[#F7EED3]/10 bg-[#161B22] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#F5C400]">
              Estadio Monumental Simón Bolívar · {dateObj.shortLabel}
            </p>
            <h2 className="font-display mt-1 text-3xl font-extrabold tracking-tight text-[#F7EED3] sm:text-4xl">
              Mapa Interactivo y Selección de Asientos
            </h2>
          </div>

          {/* Zone filter tabs */}
          <div
            role="tablist"
            aria-label="Filtrar localidad en el estadio"
            className="flex flex-wrap gap-1.5 rounded-xl bg-[#12161B] p-1.5"
          >
            {TICKET_ZONES.map((zone) => {
              const active = zone.id === activeZoneId;
              return (
                <button
                  key={zone.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() =>
                    onSelectZoneAndSection(zone.id, zone.sections[0].id)
                  }
                  className={`inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C400] ${
                    active
                      ? 'bg-[#F7EED3] text-[#12161B]'
                      : 'text-[#F7EED3]/80 hover:bg-[#F7EED3]/10 hover:text-[#F7EED3]'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{backgroundColor: zone.color}}
                    aria-hidden="true"
                  />
                  <span>{zone.name}</span>
                  <span className="font-mono tabular-nums opacity-75">
                    ${zone.price}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Left: Interactive SVG Stadium Diagram */}
          <div className="rounded-xl border border-[#F7EED3]/12 bg-[#9E0B0E]/30 p-4 sm:p-6 lg:col-span-5">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#F7EED3]/85">
                Toca un sector del estadio
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.9, z - 0.15))}
                  aria-label="Alejar mapa del estadio"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#F7EED3]/20 bg-[#12161B]/70 text-[#F7EED3] hover:border-[#F5C400]"
                >
                  <ZoomOut className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.35, z + 0.15))}
                  aria-label="Acercar mapa del estadio"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#F7EED3]/20 bg-[#12161B]/70 text-[#F7EED3] hover:border-[#F5C400]"
                >
                  <ZoomIn className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  aria-label="Restablecer zoom del estadio"
                  className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#F7EED3]/20 bg-[#12161B]/70 text-[#F7EED3] hover:border-[#F5C400]"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#F7EED3]/15 bg-[#9E0B0E]/85 p-3">
              <div
                className="transition-transform duration-150 ease-out"
                style={{transform: `scale(${zoom})`, transformOrigin: 'center'}}
              >
                <svg
                  viewBox="0 0 420 355"
                  className="mx-auto h-auto w-full max-w-[380px] select-none"
                  role="img"
                  aria-label="Plano interactivo del Estadio Monumental Simón Bolívar con las zonas Hora Loca, Bendito, Conga, Dame un Break y High"
                >
                  {/* Cream Stadium Outer Shell matching reference poster */}
                  <path
                    d="M 105 32 L 315 32 L 385 110 C 415 190 365 335 210 340 C 55 335 5 190 35 110 Z"
                    fill="#F7EED3"
                    stroke="#12161B"
                    strokeWidth="2.5"
                  />

                  {/* Conga Field Zone (Center) */}
                  <g
                    role="button"
                    tabIndex={0}
                    aria-label="Conga Cancha Central $120"
                    onClick={() => onSelectZoneAndSection('conga', 'cg-norte')}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectZoneAndSection('conga', 'cg-norte');
                      }
                    }}
                    onMouseEnter={() => setHoveredSection('cg-norte')}
                    onMouseLeave={() => setHoveredSection(null)}
                    className="cursor-pointer outline-none"
                  >
                    <path
                      d="M 122 104 L 298 104 L 284 195 C 245 220 175 220 136 195 Z"
                      fill="#8D867E"
                      stroke={
                        activeZoneId === 'conga' || hoveredSection === 'cg-norte'
                          ? '#F5C400'
                          : '#F7EED3'
                      }
                      strokeWidth={activeZoneId === 'conga' ? 3 : 1.5}
                      opacity={
                        activeZoneId === 'conga' || hoveredSection === 'cg-norte'
                          ? 1
                          : 0.9
                      }
                    />
                    <text
                      x="210"
                      y="188"
                      textAnchor="middle"
                      fill="#F7EED3"
                      fontSize="11"
                      fontWeight="800"
                      fontFamily="Barlow Condensed, sans-serif"
                    >
                      CONGA · $120
                    </text>
                  </g>

                  {/* Curved bowl sections (Hora Loca, Bendito, Dame un Break, High) */}
                  {svgSections.map((shape) => {
                    const zone = ZONE_BY_ID[shape.zoneId];
                    const isActive = activeSection.id === shape.sectionId;
                    const isZoneMatch = activeZoneId === shape.zoneId;
                    const isHovered = hoveredSection === shape.sectionId;

                    return (
                      <path
                        key={shape.sectionId}
                        d={shape.path}
                        fill={zone.color}
                        stroke={
                          isActive
                            ? '#12161B'
                            : isHovered || isZoneMatch
                              ? '#F7EED3'
                              : '#F7EED3'
                        }
                        strokeWidth={isActive ? 3 : isHovered ? 2.2 : 1.2}
                        opacity={
                          isActive || isHovered || isZoneMatch ? 1 : 0.86
                        }
                        role="button"
                        tabIndex={0}
                        aria-label={shape.label}
                        onClick={() =>
                          onSelectZoneAndSection(shape.zoneId, shape.sectionId)
                        }
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectZoneAndSection(
                              shape.zoneId,
                              shape.sectionId,
                            );
                          }
                        }}
                        onMouseEnter={() => setHoveredSection(shape.sectionId)}
                        onMouseLeave={() => setHoveredSection(null)}
                        className="cursor-pointer transition-opacity duration-150 outline-none"
                      />
                    );
                  })}

                  {/* TARIMA (T-shaped Stage at North end) */}
                  <g aria-hidden="true">
                    <rect
                      x="148"
                      y="44"
                      width="124"
                      height="34"
                      rx="3"
                      fill="#12161B"
                      stroke="#F7EED3"
                      strokeWidth="2"
                    />
                    <rect
                      x="196"
                      y="76"
                      width="28"
                      height="52"
                      rx="2"
                      fill="#12161B"
                      stroke="#F7EED3"
                      strokeWidth="2"
                    />
                    <text
                      x="210"
                      y="66"
                      textAnchor="middle"
                      fill="#F7EED3"
                      fontSize="14"
                      fontWeight="800"
                      letterSpacing="1.5"
                      fontFamily="Barlow Condensed, sans-serif"
                    >
                      TARIMA
                    </text>
                  </g>
                </svg>
              </div>
            </div>

            {/* Legend matching reference poster */}
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
              {TICKET_ZONES.map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => onSelectZoneAndSection(z.id, z.sections[0].id)}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors ${
                    activeZoneId === z.id
                      ? 'border-[#F5C400] bg-[#12161B] text-[#F7EED3]'
                      : 'border-[#F7EED3]/15 bg-[#12161B]/50 text-[#F7EED3]/80 hover:border-[#F7EED3]/40'
                  }`}
                >
                  <span className="flex items-center gap-1.5 min-w-0">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{backgroundColor: z.color}}
                      aria-hidden="true"
                    />
                    <span className="truncate font-semibold">{z.name}</span>
                  </span>
                  <span className="font-mono font-bold tabular-nums shrink-0">
                    ${z.price}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Right: Interactive Seat Grid & Contiguous Selection Summary */}
          <div className="space-y-6 lg:col-span-7">
            <div className="rounded-xl border border-[#F7EED3]/12 bg-[#1A2027] p-4 sm:p-6">
              {/* Section header + sub-section switcher */}
              <div className="flex flex-col justify-between gap-4 border-b border-[#F7EED3]/10 pb-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{backgroundColor: activeZone.color}}
                      aria-hidden="true"
                    />
                    <h3 className="font-display text-2xl font-extrabold text-[#F7EED3]">
                      {activeSection.name}
                    </h3>
                    <span className="font-mono text-lg font-bold tabular-nums text-[#F5C400]">
                      ${activeZone.price}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-[#F7EED3]/70">
                    {activeZone.viewAngle} · {activeZone.gate}
                  </p>
                </div>

                {/* Sub-section selector buttons */}
                <div className="flex flex-wrap gap-1.5">
                  {activeZone.sections.map((sec) => {
                    const isSecActive = sec.id === activeSection.id;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() =>
                          onSelectZoneAndSection(activeZone.id, sec.id)
                        }
                        className={`min-h-[36px] cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          isSecActive
                            ? 'bg-[#F5C400] text-[#12161B]'
                            : 'border border-[#F7EED3]/15 bg-[#12161B] text-[#F7EED3]/80 hover:border-[#F7EED3]/40'
                        }`}
                      >
                        {sec.name.replace(activeZone.name, '').trim() ||
                          sec.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick stepper for standing Conga zone */}
              {activeSection.isStanding && (
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#F7EED3]/15 bg-[#12161B]/60 px-4 py-3">
                  <div>
                    <p className="text-sm font-bold text-[#F7EED3]">
                      Acceso Rápido Cancha (De pie)
                    </p>
                    <p className="text-xs text-[#F7EED3]/70">
                      Añade entradas generales de Conga o selecciona ubicaciones
                      numeradas de control abajo.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleQuickCongaAdjust(-1)}
                      disabled={congaSelectedCount === 0}
                      aria-label="Quitar una entrada Conga"
                      className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-[#F7EED3]/25 bg-[#1A2027] text-[#F7EED3] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <span className="min-w-[2.5rem] text-center font-mono text-base font-bold tabular-nums text-[#F5C400]">
                      {congaSelectedCount}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleQuickCongaAdjust(1)}
                      aria-label="Agregar una entrada Conga"
                      className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-[#F5C400] text-[#12161B] hover:bg-[#FFD32C]"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* Stage direction indicator */}
              <div className="mt-4 mb-3 flex items-center justify-center">
                <div className="w-2/3 rounded-b-lg border border-t-0 border-[#F7EED3]/20 bg-[#12161B] py-1.5 text-center text-[11px] font-bold tracking-widest text-[#F7EED3]/70 uppercase">
                  Dirección hacia la Tarima
                </div>
              </div>

              {/* Seat Matrix */}
              <div className="space-y-2.5 overflow-x-auto pb-2">
                {activeSection.rows.map((row, rowIdx) => (
                  <div
                    key={row}
                    className="flex items-center justify-start gap-2 sm:justify-center"
                  >
                    <span className="w-7 shrink-0 font-mono text-xs font-bold text-[#F7EED3]/65">
                      {row}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {Array.from(
                        {length: activeSection.seatsPerRow},
                        (_, idx) => {
                          const seatNumber = idx + 1;
                          const seatKey = buildSeatKey(
                            selectedDate,
                            activeSection.id,
                            row,
                            seatNumber,
                          );
                          const occupied =
                            isBaselineOccupied(
                              selectedDate,
                              activeSection.id,
                              rowIdx,
                              seatNumber,
                            ) || Boolean(purchasedSeatKeys[seatKey]);
                          const isChosen = Boolean(selectedKeyLookup[seatKey]);
                          const label = `${row}-${seatNumber}`;

                          return (
                            <button
                              key={seatKey}
                              type="button"
                              disabled={occupied}
                              aria-pressed={isChosen}
                              aria-label={`Fila ${row}, Asiento ${seatNumber} — ${
                                occupied
                                  ? 'Ocupado'
                                  : isChosen
                                    ? 'Seleccionado'
                                    : `Disponible $${activeZone.price}`
                              }`}
                              onClick={() =>
                                onToggleSeat({
                                  seatKey,
                                  dateId: selectedDate,
                                  zoneId: activeZone.id,
                                  sectionId: activeSection.id,
                                  sectionName: activeSection.name,
                                  row,
                                  seatNumber,
                                  label,
                                  price: activeZone.price,
                                })
                              }
                              className={`inline-flex h-10 w-9 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold tabular-nums transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C400] sm:w-10 ${
                                occupied
                                  ? 'cursor-not-allowed border border-[#F7EED3]/10 bg-[#12161B]/60 text-[#F7EED3]/25'
                                  : isChosen
                                    ? 'cursor-pointer scale-[1.04] border-2 border-[#F7EED3] bg-[#F5C400] text-[#12161B] shadow-sm'
                                    : 'cursor-pointer border border-[#F7EED3]/25 bg-[#12161B] text-[#F7EED3] hover:border-[#F5C400] hover:text-[#F5C400]'
                              }`}
                            >
                              {occupied ? (
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                              ) : isChosen ? (
                                <Check
                                  className="h-3.5 w-3.5 stroke-[3]"
                                  aria-hidden="true"
                                />
                              ) : (
                                seatNumber
                              )}
                            </button>
                          );
                        },
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Accessible Legend (Icon + Text, never hue-only) */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-5 border-t border-[#F7EED3]/10 pt-3 text-xs text-[#F7EED3]/80">
                <span className="inline-flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-[#F7EED3]/30 bg-[#12161B] font-mono text-[10px]">
                    1
                  </span>
                  <span>Disponible</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-[#F7EED3] bg-[#F5C400] text-[#12161B]">
                    <Check className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                  </span>
                  <span>Seleccionado</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded border border-[#F7EED3]/15 bg-[#12161B]/60 text-[#F7EED3]/35">
                    <X className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <span>Ocupado</span>
                </span>
              </div>
            </div>

            {/* Contiguous Live Selection & Direct Binance Checkout Bar */}
            <div className="rounded-xl border border-[#F7EED3]/15 bg-[#1A2027] p-4 sm:p-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs font-semibold text-[#F7EED3]/70">
                    Resumen de selección ({selectedSeats.length}{' '}
                    {selectedSeats.length === 1 ? 'entrada' : 'entradas'})
                  </p>
                  <p className="font-mono mt-0.5 text-2xl font-bold tabular-nums text-[#F5C400]">
                    Total: ${subtotal} USD
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {selectedSeats.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearCart}
                      className="min-h-[44px] cursor-pointer rounded-lg border border-[#F7EED3]/20 px-3.5 py-2 text-xs font-semibold text-[#F7EED3]/80 hover:border-[#E6263A] hover:text-[#FF5C6D] whitespace-nowrap shrink-0"
                    >
                      Limpiar
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onOpenCheckout}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg border border-[#F5C400]/50 bg-[#12161B] px-4 py-2.5 text-sm font-bold text-[#F5C400] hover:bg-[#F5C400]/15 whitespace-nowrap shrink-0"
                  >
                    <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Abrir Pasarela</span>
                  </button>
                  <a
                    href={BINANCE_PAY_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#F5C400] px-5 py-2.5 text-sm font-bold text-[#12161B] hover:bg-[#FFD32C] whitespace-nowrap shrink-0"
                  >
                    <span>Pagar en Binance</span>
                    <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {selectedSeats.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2 border-t border-[#F7EED3]/10 pt-3">
                  {selectedSeats.map((seat) => (
                    <button
                      key={seat.seatKey}
                      type="button"
                      onClick={() => onToggleSeat(seat)}
                      title="Quitar asiento"
                      className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#F7EED3]/20 bg-[#12161B] px-2.5 py-1.5 text-xs text-[#F7EED3] hover:border-[#E6263A]"
                    >
                      <span className="font-semibold">{seat.sectionName}</span>
                      <span className="font-mono text-[#F5C400] tabular-nums">
                        {seat.label}
                      </span>
                      <span className="font-mono text-[#F7EED3]/70 tabular-nums">
                        ${seat.price}
                      </span>
                      <X
                        className="h-3.5 w-3.5 text-[#F7EED3]/50"
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
