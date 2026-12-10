import React from 'react';
import {ShoppingBag} from 'lucide-react';

interface HeaderProps {
  cartCount: number;
  ticketsCount: number;
  onOpenCheckout: () => void;
  onOpenMyTickets: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  cartCount,
  ticketsCount,
  onOpenCheckout,
  onOpenMyTickets,
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-[#F7EED3]/15 bg-[#12161B]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
        {/* Zone 1: Single text wordmark */}
        <a
          href="#inicio"
          className="font-display text-xl font-extrabold tracking-tight text-[#F5C400] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5C400] sm:text-2xl"
        >
          RAWAYANA TOUR
        </a>

        {/* Zone 2: 4 concise single-line text links */}
        <nav
          aria-label="Navegación principal"
          className="hidden items-center gap-6 text-sm font-medium text-[#F7EED3]/80 md:flex"
        >
          <a
            href="#entradas"
            className="hover:text-[#F5C400] hover:underline hover:underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Entradas
          </a>
          <a
            href="#asientos"
            className="hover:text-[#F5C400] hover:underline hover:underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Asientos
          </a>
          <a
            href="#mapa-estadio"
            className="hover:text-[#F5C400] hover:underline hover:underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Cómo Llegar
          </a>
          <button
            type="button"
            onClick={onOpenMyTickets}
            className="cursor-pointer hover:text-[#F5C400] hover:underline hover:underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            {ticketsCount > 0 ? `Mis Boletos (${ticketsCount})` : 'Mis Boletos'}
          </button>
        </nav>

        {/* Zone 3: 1 primary CTA */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenMyTickets}
            className="inline-flex min-h-[40px] items-center px-3 py-2 text-xs font-semibold text-[#F7EED3]/90 hover:text-[#F5C400] whitespace-nowrap shrink-0 md:hidden"
          >
            {ticketsCount > 0 ? `Boletos (${ticketsCount})` : 'Boletos'}
          </button>
          <button
            type="button"
            onClick={onOpenCheckout}
            className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg bg-[#F5C400] px-4 py-2 text-xs font-bold text-[#12161B] transition-transform duration-150 hover:bg-[#FFD32C] active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5C400] sm:text-sm"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">
              {cartCount > 0 ? `Pagar (${cartCount})` : 'Pasarela'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
