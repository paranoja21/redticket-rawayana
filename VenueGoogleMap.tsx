/// <reference types="google.maps" />
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Car,
  ExternalLink,
  Footprints,
  MapPin,
  Navigation,
  Search,
  TrainFront,
  X,
} from 'lucide-react';

const MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

// General Caracas valley initial viewport center before Places API resolves venue coordinates
const CARACAS_INITIAL_CENTER: google.maps.LatLngLiteral = {
  lat: 10.4806,
  lng: -66.9036,
};

interface VenueInfo {
  id: string;
  displayName: string;
  formattedAddress: string;
  location: google.maps.LatLngLiteral;
  googleMapsURI?: string;
}

interface NearbyPlaceItem {
  id: string;
  displayName: string;
  formattedAddress: string;
  location: google.maps.LatLngLiteral;
  googleMapsURI?: string;
}

type NearbyCategory =
  | 'transit_station'
  | 'parking'
  | 'restaurant'
  | 'lodging';

const NEARBY_CATEGORIES: Array<{
  id: NearbyCategory;
  label: string;
  pinColor: string;
}> = [
  {id: 'transit_station', label: 'Metro y Transporte', pinColor: '#F5C400'},
  {id: 'parking', label: 'Estacionamiento', pinColor: '#8DB600'},
  {id: 'restaurant', label: 'Restaurantes', pinColor: '#E6263A'},
  {id: 'lodging', label: 'Hoteles', pinColor: '#F36514'},
];

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('429') ||
    msg.includes('Quota')
  );
}

function triggerQuotaBannerIfNeeded(err: unknown) {
  if (isQuotaError(err)) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
}

function toLatLngLiteral(
  loc: google.maps.LatLng | google.maps.LatLngLiteral | null | undefined,
): google.maps.LatLngLiteral | null {
  if (!loc) return null;
  const lat = typeof loc.lat === 'function' ? loc.lat() : loc.lat;
  const lng = typeof loc.lng === 'function' ? loc.lng() : loc.lng;
  if (typeof lat !== 'number' || typeof lng !== 'number') return null;
  return {lat, lng};
}

interface NearbyMarkerProps {
  place: NearbyPlaceItem;
  pinColor: string;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

const NearbyMarker: React.FC<NearbyMarkerProps> = ({
  place,
  pinColor,
  isOpen,
  onToggle,
  onClose,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={place.location}
        title={place.displayName}
        onClick={onToggle}
      >
        <Pin
          background={pinColor}
          borderColor="#12161B"
          glyphColor="#12161B"
          scale={0.95}
        />
      </AdvancedMarker>

      {isOpen && marker && (
        <InfoWindow anchor={marker} onCloseClick={onClose} maxWidth={240}>
          <div className="space-y-1.5 text-[#12161B]">
            <p className="text-sm font-bold leading-snug">
              {place.displayName}
            </p>
            {place.formattedAddress && (
              <p className="text-xs text-slate-600">{place.formattedAddress}</p>
            )}
            {place.googleMapsURI && (
              <a
                href={place.googleMapsURI}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#9E0B0E] underline"
              >
                <span>Ver en Google Maps</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>
        </InfoWindow>
      )}
    </>
  );
};

interface VenueMapContentProps {
  venue: VenueInfo | null;
  onVenueResolved: (venue: VenueInfo) => void;
  onVenueError: (msg: string) => void;
  nearbyPlaces: NearbyPlaceItem[];
  activeCategory: NearbyCategory;
  onNearbyResolved: (places: NearbyPlaceItem[]) => void;
  originPlace: {
    label: string;
    location: google.maps.LatLngLiteral;
  } | null;
  travelMode: google.maps.TravelModeString;
  onRouteSummary: (
    summary: {distanceMeters: number; durationMillis: number} | null,
    errorMsg: string | null,
  ) => void;
}

const VenueMapContent: React.FC<VenueMapContentProps> = ({
  venue,
  onVenueResolved,
  onVenueError,
  nearbyPlaces,
  activeCategory,
  onNearbyResolved,
  originPlace,
  travelMode,
  onRouteSummary,
}) => {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const routesLib = useMapsLibrary('routes');

  const [venueMarkerRef, venueMarker] = useAdvancedMarkerRef();
  const [venueInfoOpen, setVenueInfoOpen] = useState(true);
  const [selectedNearbyId, setSelectedNearbyId] = useState<string | null>(null);

  const venueFetchedRef = useRef(false);
  const nearbyKeyRef = useRef<string | null>(null);
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastRouteKeyRef = useRef<string | null>(null);
  const onVenueResolvedRef = useRef(onVenueResolved);
  const onVenueErrorRef = useRef(onVenueError);
  const onNearbyResolvedRef = useRef(onNearbyResolved);
  const onRouteSummaryRef = useRef(onRouteSummary);

  useEffect(() => {
    onVenueResolvedRef.current = onVenueResolved;
    onVenueErrorRef.current = onVenueError;
    onNearbyResolvedRef.current = onNearbyResolved;
    onRouteSummaryRef.current = onRouteSummary;
  });

  // 1. Dynamically resolve Estadio Monumental Simón Bolívar via Places API (New)
  useEffect(() => {
    if (!placesLib || !map || venueFetchedRef.current) return;
    venueFetchedRef.current = true;
    let cancelled = false;

    placesLib.Place.searchByText({
      textQuery: 'Estadio Monumental de Caracas Simón Bolívar, Venezuela',
      fields: [
        'id',
        'displayName',
        'formattedAddress',
        'location',
        'viewport',
        'googleMapsURI',
      ],
      maxResultCount: 1,
    })
      .then(({places}) => {
        if (cancelled) return;
        const found = places?.[0];
        const literal = toLatLngLiteral(found?.location);
        if (!found || !literal) {
          onVenueErrorRef.current(
            'No se pudo ubicar el estadio automáticamente.',
          );
          return;
        }
        if (found.viewport) {
          map.fitBounds(found.viewport);
        } else {
          map.setCenter(literal);
          map.setZoom(16);
        }
        onVenueResolvedRef.current({
          id: found.id,
          displayName:
            found.displayName || 'Estadio Monumental Simón Bolívar',
          formattedAddress: found.formattedAddress || 'La Rinconada, Caracas',
          location: literal,
          googleMapsURI: found.googleMapsURI || undefined,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        triggerQuotaBannerIfNeeded(err);
        onVenueErrorRef.current(
          'No fue posible cargar la ubicación en Google Maps.',
        );
      });

    return () => {
      cancelled = true;
    };
  }, [placesLib, map]);

  // 2. Fetch nearby places (Transit / Parking / Restaurants / Hotels) around resolved venue
  const venueLat = venue?.location.lat ?? null;
  const venueLng = venue?.location.lng ?? null;

  useEffect(() => {
    if (!placesLib || venueLat === null || venueLng === null) return;
    const reqKey = `${venueLat},${venueLng}:${activeCategory}`;
    if (nearbyKeyRef.current === reqKey) return;
    nearbyKeyRef.current = reqKey;

    let cancelled = false;
    setSelectedNearbyId(null);

    placesLib.Place.searchNearby({
      fields: ['id', 'displayName', 'formattedAddress', 'location', 'googleMapsURI'],
      locationRestriction: {
        center: {lat: venueLat, lng: venueLng},
        radius: 3500,
      },
      includedPrimaryTypes: [activeCategory],
      maxResultCount: 6,
      rankPreference: placesLib.SearchNearbyRankPreference.DISTANCE,
    })
      .then(({places}) => {
        if (cancelled) return;
        const mapped: NearbyPlaceItem[] = (places ?? [])
          .map((p): NearbyPlaceItem | null => {
            const loc = toLatLngLiteral(p.location);
            if (!loc) return null;
            return {
              id: p.id,
              displayName: p.displayName || 'Punto cercano',
              formattedAddress: p.formattedAddress || '',
              location: loc,
              googleMapsURI: p.googleMapsURI || undefined,
            };
          })
          .filter((item): item is NearbyPlaceItem => item !== null);
        onNearbyResolvedRef.current(mapped);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        triggerQuotaBannerIfNeeded(err);
        onNearbyResolvedRef.current([]);
      });

    return () => {
      cancelled = true;
    };
  }, [placesLib, venueLat, venueLng, activeCategory]);

  // 3. Compute route from user-selected origin to venue via modern Route.computeRoutes
  const originLat = originPlace?.location.lat ?? null;
  const originLng = originPlace?.location.lng ?? null;

  useEffect(() => {
    if (
      originLat === null ||
      originLng === null ||
      venueLat === null ||
      venueLng === null
    ) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastRouteKeyRef.current = null;
      onRouteSummaryRef.current(null, null);
      return;
    }

    if (!routesLib || !map) return;

    const routeKey = `${originLat},${originLng}->${venueLat},${venueLng}:${travelMode}`;
    if (lastRouteKeyRef.current === routeKey) return;
    lastRouteKeyRef.current = routeKey;

    let cancelled = false;
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];

    routesLib.Route.computeRoutes({
      origin: {lat: originLat, lng: originLng},
      destination: {lat: venueLat, lng: venueLng},
      travelMode,
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
    })
      .then(({routes}) => {
        if (cancelled) return;
        const primaryRoute = routes?.[0];
        if (!primaryRoute) {
          onRouteSummaryRef.current(
            null,
            'No se encontró ruta para este modo de transporte.',
          );
          return;
        }
        const lines = primaryRoute.createPolylines();
        lines.forEach((line: google.maps.Polyline) => {
          line.setOptions({
            strokeColor: '#F5C400',
            strokeWeight: 6,
            strokeOpacity: 0.95,
          });
          line.setMap(map);
        });
        polylinesRef.current = lines;
        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport);
        }
        onRouteSummaryRef.current(
          {
            distanceMeters: primaryRoute.distanceMeters ?? 0,
            durationMillis: primaryRoute.durationMillis ?? 0,
          },
          null,
        );
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        triggerQuotaBannerIfNeeded(err);
        onRouteSummaryRef.current(
          null,
          'No se pudo calcular la ruta. Intenta con otro punto de partida.',
        );
      });

    return () => {
      cancelled = true;
    };
  }, [routesLib, map, originLat, originLng, venueLat, venueLng, travelMode]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  const catColor =
    NEARBY_CATEGORIES.find((c) => c.id === activeCategory)?.pinColor ??
    '#F5C400';

  return (
    <>
      {venue && (
        <>
          <AdvancedMarker
            ref={venueMarkerRef}
            position={venue.location}
            title={venue.displayName}
            onClick={() => setVenueInfoOpen(true)}
          >
            <Pin
              background="#E6263A"
              borderColor="#F7EED3"
              glyphColor="#F7EED3"
              scale={1.25}
            />
          </AdvancedMarker>

          {venueInfoOpen && venueMarker && (
            <InfoWindow
              anchor={venueMarker}
              onCloseClick={() => setVenueInfoOpen(false)}
              maxWidth={260}
            >
              <div className="space-y-1.5 text-[#12161B]">
                <p className="font-display text-base font-extrabold uppercase">
                  {venue.displayName}
                </p>
                <p className="text-xs text-slate-600">
                  {venue.formattedAddress}
                </p>
                {venue.googleMapsURI && (
                  <a
                    href={venue.googleMapsURI}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#9E0B0E] underline"
                  >
                    <span>Abrir ruta en Google Maps</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </InfoWindow>
          )}
        </>
      )}

      {originPlace && (
        <AdvancedMarker
          position={originPlace.location}
          title={`Origen: ${originPlace.label}`}
        >
          <Pin
            background="#12161B"
            borderColor="#F5C400"
            glyphColor="#F5C400"
            scale={1.1}
          />
        </AdvancedMarker>
      )}

      {nearbyPlaces.map((np) => (
        <NearbyMarker
          key={np.id}
          place={np}
          pinColor={catColor}
          isOpen={selectedNearbyId === np.id}
          onToggle={() =>
            setSelectedNearbyId((prev) => (prev === np.id ? null : np.id))
          }
          onClose={() => setSelectedNearbyId(null)}
        />
      ))}
    </>
  );
};

interface OriginAutocompleteProps {
  venueLocation: google.maps.LatLngLiteral | null;
  onSelectOrigin: (
    origin: {label: string; location: google.maps.LatLngLiteral} | null,
  ) => void;
}

const OriginAutocomplete: React.FC<OriginAutocompleteProps> = ({
  venueLocation,
  onSelectOrigin,
}) => {
  const placesLib = useMapsLibrary('places');
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<
    google.maps.places.AutocompleteSuggestion[]
  >([]);
  const [loading, setLoading] = useState(false);
  const sessionTokenRef =
    useRef<google.maps.places.AutocompleteSessionToken | null>(null);
  const lastKeyRef = useRef<string | null>(null);

  const trimmed = query.trim();
  const venueLat = venueLocation?.lat ?? null;
  const venueLng = venueLocation?.lng ?? null;

  useEffect(() => {
    if (!placesLib || trimmed.length < 3) {
      setSuggestions([]);
      setLoading(false);
      return;
    }

    const reqKey = `${trimmed}::${venueLat ?? ''},${venueLng ?? ''}`;
    if (lastKeyRef.current === reqKey) return;

    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      lastKeyRef.current = reqKey;
      if (!sessionTokenRef.current) {
        sessionTokenRef.current = new placesLib.AutocompleteSessionToken();
      }
      setLoading(true);
      placesLib.AutocompleteSuggestion.fetchAutocompleteSuggestions({
        input: trimmed,
        includedRegionCodes: ['ve'],
        sessionToken: sessionTokenRef.current,
        ...(venueLat !== null && venueLng !== null
          ? {
              locationBias: {
                center: {lat: venueLat, lng: venueLng},
                radius: 25000,
              },
            }
          : {}),
      })
        .then((res) => {
          if (cancelled) return;
          setSuggestions(res.suggestions ?? []);
          setLoading(false);
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          triggerQuotaBannerIfNeeded(err);
          setSuggestions([]);
          setLoading(false);
        });
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [placesLib, trimmed, venueLat, venueLng]);

  const handleChoose = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      const pred = suggestion.placePrediction;
      if (!pred) return;
      try {
        const place = pred.toPlace();
        await place.fetchFields({
          fields: ['displayName', 'formattedAddress', 'location'],
        });
        const loc = toLatLngLiteral(place.location);
        if (loc) {
          const label =
            place.displayName || place.formattedAddress || pred.text.text;
          setQuery(label);
          setSuggestions([]);
          sessionTokenRef.current = null;
          lastKeyRef.current = null;
          onSelectOrigin({label, location: loc});
        }
      } catch (err: unknown) {
        triggerQuotaBannerIfNeeded(err);
      }
    },
    [onSelectOrigin],
  );

  return (
    <div className="relative">
      <label
        htmlFor="origin-search"
        className="mb-1.5 block text-xs font-semibold text-[#F7EED3]/80"
      >
        Calcula tu ruta desde cualquier punto de Caracas
      </label>
      <div className="relative flex items-center">
        <Search
          className="pointer-events-none absolute left-3 h-4 w-4 text-[#F7EED3]/50"
          aria-hidden="true"
        />
        <input
          id="origin-search"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ej. Altamira, Plaza Venezuela, Las Mercedes..."
          className="min-h-[44px] w-full rounded-lg border border-[#F7EED3]/20 bg-[#12161B] py-2 pr-10 pl-9 text-sm text-[#F7EED3] placeholder:text-[#F7EED3]/40 focus:border-[#F5C400] focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSuggestions([]);
              onSelectOrigin(null);
            }}
            aria-label="Limpiar origen"
            className="absolute right-2 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded text-[#F7EED3]/60 hover:text-[#F7EED3]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {loading && (
        <p className="mt-1.5 text-xs text-[#F7EED3]/60">
          Buscando ubicaciones...
        </p>
      )}

      {suggestions.length > 0 && (
        <ul className="absolute z-20 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-[#F7EED3]/20 bg-[#12161B] shadow-xl">
          {suggestions.map((s) => {
            const pred = s.placePrediction;
            if (!pred) return null;
            return (
              <li key={pred.placeId || pred.text.text}>
                <button
                  type="button"
                  onClick={() => void handleChoose(s)}
                  className="flex w-full cursor-pointer items-start gap-2 border-b border-[#F7EED3]/10 px-3 py-2.5 text-left text-xs text-[#F7EED3] last:border-b-0 hover:bg-[#F5C400]/15"
                >
                  <MapPin
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F5C400]"
                    aria-hidden="true"
                  />
                  <span>{pred.text.text}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export const VenueGoogleMap: React.FC = () => {
  const [venue, setVenue] = useState<VenueInfo | null>(null);
  const [venueError, setVenueError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] =
    useState<NearbyCategory>('transit_station');
  const [nearbyPlaces, setNearbyPlaces] = useState<NearbyPlaceItem[]>([]);
  const [originPlace, setOriginPlace] = useState<{
    label: string;
    location: google.maps.LatLngLiteral;
  } | null>(null);
  const [travelMode, setTravelMode] =
    useState<google.maps.TravelModeString>('DRIVING');
  const [routeSummary, setRouteSummary] = useState<{
    distanceMeters: number;
    durationMillis: number;
  } | null>(null);
  const [routeError, setRouteError] = useState<string | null>(null);

  const handleRouteSummary = useCallback(
    (
      summary: {distanceMeters: number; durationMillis: number} | null,
      errMsg: string | null,
    ) => {
      setRouteSummary(summary);
      setRouteError(errMsg);
    },
    [],
  );

  return (
    <section
      id="mapa-estadio"
      className="border-b border-[#F7EED3]/10 bg-[#12161B] py-12 sm:py-16"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#F5C400]">
              Ubicación y Rutas en Tiempo Real
            </p>
            <h2 className="font-display mt-1 text-3xl font-extrabold tracking-tight text-[#F7EED3] sm:text-4xl">
              Cómo Llegar al Estadio
            </h2>
          </div>

          {venue?.googleMapsURI && (
            <a
              href={venue.googleMapsURI}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#F5C400] px-4 py-2.5 text-sm font-bold text-[#12161B] hover:bg-[#FFD32C] whitespace-nowrap shrink-0"
            >
              <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Abrir en Google Maps</span>
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
          )}
        </div>

        {!MAPS_API_KEY ? (
          <div className="rounded-xl border border-[#F7EED3]/15 bg-[#1A2027] p-8 text-center">
            <p className="text-base font-semibold text-[#F7EED3]">
              El mapa interactivo requiere una clave de Google Maps Platform
              configurada.
            </p>
            <p className="mt-2 text-sm text-[#F7EED3]/70">
              Estadio Monumental Simón Bolívar · La Rinconada, Caracas,
              Venezuela.
            </p>
          </div>
        ) : (
          <APIProvider apiKey={MAPS_API_KEY} language="es" region="VE">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
              {/* Left Interactive Controls Panel */}
              <div className="flex flex-col justify-between gap-5 rounded-xl border border-[#F7EED3]/12 bg-[#1A2027] p-5 lg:col-span-5">
                <div className="space-y-5">
                  {/* Live resolved Venue Header */}
                  <div className="border-b border-[#F7EED3]/10 pb-4">
                    <h3 className="font-display text-xl font-extrabold text-[#F7EED3]">
                      {venue?.displayName ??
                        'Buscando Estadio Monumental Simón Bolívar...'}
                    </h3>
                    <p className="mt-1 text-sm text-[#F7EED3]/75">
                      {venue?.formattedAddress ??
                        venueError ??
                        'Cargando dirección verificada desde Google Places...'}
                    </p>
                  </div>

                  {/* Origin Autocomplete + Travel Mode */}
                  <div className="space-y-3">
                    <OriginAutocomplete
                      venueLocation={venue?.location ?? null}
                      onSelectOrigin={setOriginPlace}
                    />

                    <div className="flex items-center gap-1.5">
                      {(
                        [
                          {id: 'DRIVING', label: 'Auto', Icon: Car},
                          {id: 'TRANSIT', label: 'Metro / Bus', Icon: TrainFront},
                          {id: 'WALKING', label: 'A pie', Icon: Footprints},
                        ] as const
                      ).map(({id, label, Icon}) => (
                        <button
                          key={id}
                          type="button"
                          onClick={() => setTravelMode(id)}
                          className={`inline-flex min-h-[38px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            travelMode === id
                              ? 'bg-[#F5C400] text-[#12161B]'
                              : 'border border-[#F7EED3]/15 bg-[#12161B] text-[#F7EED3]/80 hover:border-[#F7EED3]/35'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{label}</span>
                        </button>
                      ))}
                    </div>

                    {routeSummary && (
                      <div className="flex items-center justify-between rounded-lg border border-[#F5C400]/30 bg-[#12161B] px-3.5 py-2.5 text-xs">
                        <span className="font-semibold text-[#F7EED3]">
                          Ruta estimada al estadio
                        </span>
                        <span className="font-mono font-bold tabular-nums text-[#F5C400]">
                          {(routeSummary.distanceMeters / 1000).toFixed(1)} km ·{' '}
                          {Math.max(
                            1,
                            Math.round(routeSummary.durationMillis / 60000),
                          )}{' '}
                          min
                        </span>
                      </div>
                    )}
                    {routeError && (
                      <p className="text-xs text-[#FF5C6D]">{routeError}</p>
                    )}
                  </div>

                  {/* Nearby Points of Interest */}
                  <div className="border-t border-[#F7EED3]/10 pt-4">
                    <p className="mb-2 text-xs font-semibold text-[#F7EED3]/80">
                      Explorar puntos cercanos al estadio
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {NEARBY_CATEGORIES.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setActiveCategory(cat.id)}
                          className={`inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            activeCategory === cat.id
                              ? 'bg-[#F7EED3] text-[#12161B]'
                              : 'border border-[#F7EED3]/15 bg-[#12161B] text-[#F7EED3]/80 hover:border-[#F7EED3]/35'
                          }`}
                        >
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{backgroundColor: cat.pinColor}}
                            aria-hidden="true"
                          />
                          <span>{cat.label}</span>
                        </button>
                      ))}
                    </div>

                    <ul className="mt-3 max-h-44 space-y-2 overflow-y-auto pr-1">
                      {nearbyPlaces.length === 0 ? (
                        <li className="text-xs text-[#F7EED3]/55">
                          Cargando lugares cercanos verificados...
                        </li>
                      ) : (
                        nearbyPlaces.map((np) => (
                          <li
                            key={np.id}
                            className="flex items-start justify-between gap-2 rounded-lg border border-[#F7EED3]/10 bg-[#12161B]/70 px-3 py-2 text-xs"
                          >
                            <div className="min-w-0">
                              <p className="truncate font-semibold text-[#F7EED3]">
                                {np.displayName}
                              </p>
                              <p className="truncate text-[11px] text-[#F7EED3]/60">
                                {np.formattedAddress}
                              </p>
                            </div>
                            {np.googleMapsURI && (
                              <a
                                href={np.googleMapsURI}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Abrir ${np.displayName} en Google Maps`}
                                className="shrink-0 text-[#F5C400] hover:underline"
                              >
                                <ExternalLink
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </a>
                            )}
                          </li>
                        ))
                      )}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Right Map Canvas (Explicit height required per CF2) */}
              <div className="h-[420px] w-full overflow-hidden rounded-xl border border-[#F7EED3]/15 bg-[#1A2027] sm:h-[480px] lg:col-span-7 lg:h-auto lg:min-h-[520px]">
                <GoogleMap
                  defaultCenter={CARACAS_INITIAL_CENTER}
                  defaultZoom={12}
                  mapId="DEMO_MAP_ID"
                  gestureHandling="greedy"
                  disableDefaultUI={false}
                  internalUsageAttributionIds={[
                    'gmp_mcp_codeassist_v1_aistudio',
                  ]}
                  style={{width: '100%', height: '100%'}}
                >
                  <VenueMapContent
                    venue={venue}
                    onVenueResolved={setVenue}
                    onVenueError={setVenueError}
                    nearbyPlaces={nearbyPlaces}
                    activeCategory={activeCategory}
                    onNearbyResolved={setNearbyPlaces}
                    originPlace={originPlace}
                    travelMode={travelMode}
                    onRouteSummary={handleRouteSummary}
                  />
                </GoogleMap>
              </div>
            </div>
          </APIProvider>
        )}
      </div>
    </section>
  );
};
