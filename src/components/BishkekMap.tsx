import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  APILoadingStatus,
  APIProvider,
  AdvancedMarker,
  ColorScheme,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Car, Footprints, LocateFixed, MapPin, Navigation, RotateCcw } from 'lucide-react';
import { BRANCHES, Branch } from '../data/barbershop';
import { Locale, TRANSLATIONS } from '../i18n/translations';

interface BishkekMapProps {
  locale: Locale;
  selectedBranchId: string;
  onSelectBranch: (branchId: string) => void;
  onBookBranch: (branchId: string) => void;
}

interface ResolvedBranchPlace {
  branch: Branch;
  location: google.maps.LatLngLiteral;
  formattedAddress: string;
}

interface RouteSummary {
  distanceMeters: number;
  durationMillis: number;
  branchId: string;
  travelMode: 'DRIVING' | 'WALKING';
}

const BRANCH_QUERIES: Record<string, string[]> = {
  razzakova: [
    'улица Раззакова 32, Бишкек, Кыргызстан',
    'улица Раззакова, Бишкек, Кыргызстан',
  ],
  ortosay: [
    'улица Юнусалиева 177/1, Бишкек, Кыргызстан',
    'улица Юнусалиева, Орто-Сай, Бишкек, Кыргызстан',
  ],
};

function isQuotaError(err: unknown): boolean {
  const msg = String(err ?? '');
  return (
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    msg.includes('QuotaExceeded') ||
    msg.includes('429')
  );
}

interface BranchMarkerProps {
  locale: Locale;
  item: ResolvedBranchPlace;
  isSelected: boolean;
  isInfoOpen: boolean;
  onSelect: (branchId: string) => void;
  onCloseInfo: () => void;
  onBook: (branchId: string) => void;
}

function BranchMarker({
  locale,
  item,
  isSelected,
  isInfoOpen,
  onSelect,
  onCloseInfo,
  onBook,
}: BranchMarkerProps) {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const t = TRANSLATIONS[locale];

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={item.location}
        title={item.branch.name[locale]}
        zIndex={isSelected ? 1000 : 10}
        onClick={() => onSelect(item.branch.id)}
      >
        <Pin
          background={isSelected ? '#C69C6D' : '#262420'}
          borderColor={isSelected ? '#F4F1EA' : '#9C968B'}
          glyphColor={isSelected ? '#0C0C0B' : '#F4F1EA'}
          scale={isSelected ? 1.25 : 1.05}
        />
      </AdvancedMarker>

      {isInfoOpen && marker && (
        <InfoWindow anchor={marker} maxWidth={270} onCloseClick={onCloseInfo}>
          <div className="p-1 text-[#121210] space-y-2">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#8B6B43]">
                {item.branch.district[locale]}
              </div>
              <div className="text-sm font-bold text-[#121210] mt-0.5">
                {item.branch.name[locale]}
              </div>
              <div className="text-xs text-[#4A463F] mt-0.5">
                {locale === 'en' ? item.branch.address.en : item.formattedAddress || item.branch.address.ru}
              </div>
              <div className="text-[11px] text-[#6B665D] mt-1 tabular-nums">
                {item.branch.hours[locale]}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onBook(item.branch.id)}
              className="w-full py-1.5 px-3 bg-[#121210] text-[#F4F1EA] text-xs font-semibold rounded hover:bg-[#2A2823] transition-colors cursor-pointer"
            >
              {t.map.bookHereBtn}
            </button>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function BishkekMapController({
  locale,
  resolvedPlaces,
  selectedBranchId,
  userOrigin,
  travelMode,
  onRouteComputed,
  onRouteError,
  onRouteLoadingChange,
}: {
  locale: Locale;
  resolvedPlaces: ResolvedBranchPlace[];
  selectedBranchId: string;
  userOrigin: google.maps.LatLngLiteral | null;
  travelMode: 'DRIVING' | 'WALKING';
  onRouteComputed: (summary: RouteSummary | null) => void;
  onRouteError: (message: string) => void;
  onRouteLoadingChange: (loading: boolean) => void;
}) {
  const map = useMap();
  const coreLib = useMapsLibrary('core');
  const routesLib = useMapsLibrary('routes');
  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const t = TRANSLATIONS[locale];

  const selectedPlace = useMemo(
    () => resolvedPlaces.find((p) => p.branch.id === selectedBranchId) || resolvedPlaces[0],
    [resolvedPlaces, selectedBranchId]
  );

  useEffect(() => {
    if (!map || !selectedPlace || userOrigin) return;
    map.panTo(selectedPlace.location);
    map.setZoom(15);
  }, [map, selectedPlace, userOrigin]);

  useEffect(() => {
    polylinesRef.current.forEach((p) => p.setMap(null));
    polylinesRef.current = [];

    if (!map || !routesLib || !coreLib || !userOrigin || !selectedPlace) {
      onRouteComputed(null);
      return;
    }

    let cancelled = false;
    onRouteLoadingChange(true);
    onRouteError('');

    const request = {
      origin: userOrigin,
      destination: selectedPlace.location,
      travelMode,
      fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
    };

    const RouteClass = routesLib.Route as unknown as {
      computeRoutes: (req: unknown) => Promise<{
        routes?: Array<{
          createPolylines: () => google.maps.Polyline[];
          viewport?: google.maps.LatLngBounds;
          distanceMeters?: number;
          durationMillis?: number;
        }>;
      }>;
    };

    RouteClass.computeRoutes(request)
      .then(({ routes }) => {
        if (cancelled) return;
        onRouteLoadingChange(false);

        if (!routes || routes.length === 0) {
          onRouteError(t.map.routeNotFound);
          onRouteComputed(null);
          return;
        }

        const primaryRoute = routes[0];
        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline) => {
          polyline.setOptions({
            strokeColor: '#C69C6D',
            strokeOpacity: 0.95,
            strokeWeight: 5,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, 48);
        }

        onRouteComputed({
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
          branchId: selectedPlace.branch.id,
          travelMode,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        onRouteLoadingChange(false);
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        onRouteError(t.map.routeFailed);
        onRouteComputed(null);
      });

    return () => {
      cancelled = true;
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, [
    map,
    routesLib,
    coreLib,
    userOrigin,
    selectedPlace,
    travelMode,
    t.map.routeNotFound,
    t.map.routeFailed,
    onRouteComputed,
    onRouteError,
    onRouteLoadingChange,
  ]);

  return null;
}

function BishkekMapInner({
  locale,
  selectedBranchId,
  onSelectBranch,
  onBookBranch,
}: BishkekMapProps) {
  const t = TRANSLATIONS[locale];
  const status = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');
  const coreLib = useMapsLibrary('core');
  const map = useMap();

  const [resolvedPlaces, setResolvedPlaces] = useState<ResolvedBranchPlace[]>([]);
  const [resolving, setResolving] = useState<boolean>(true);
  const [hasResolveError, setHasResolveError] = useState<boolean>(false);
  const [openInfoBranchId, setOpenInfoBranchId] = useState<string | null>(selectedBranchId);

  const [userOrigin, setUserOrigin] = useState<google.maps.LatLngLiteral | null>(null);
  const [travelMode, setTravelMode] = useState<'DRIVING' | 'WALKING'>('DRIVING');
  const [routeSummary, setRouteSummary] = useState<RouteSummary | null>(null);
  const [routeLoading, setRouteLoading] = useState<boolean>(false);
  const [geoLoading, setGeoLoading] = useState<boolean>(false);
  const [routeError, setRouteError] = useState<string>('');

  useEffect(() => {
    setOpenInfoBranchId(selectedBranchId);
  }, [selectedBranchId]);

  useEffect(() => {
    if (!placesLib) return;
    let cancelled = false;

    const findBranchPlace = async (branch: Branch): Promise<ResolvedBranchPlace | null> => {
      const queries = BRANCH_QUERIES[branch.id] || [`${branch.address.ru}, Бишкек, Кыргызстан`];
      for (const textQuery of queries) {
        try {
          const { places } = await placesLib.Place.searchByText({
            textQuery,
            fields: ['displayName', 'formattedAddress', 'location'],
            language: 'ru',
            region: 'KG',
            maxResultCount: 1,
            internalUsageAttributionIds: ['gmp_mcp_codeassist_v1_aistudio'],
          } as google.maps.places.SearchByTextRequest);

          const first = places?.[0];
          if (first?.location) {
            return {
              branch,
              location: {
                lat: first.location.lat(),
                lng: first.location.lng(),
              },
              formattedAddress: first.formattedAddress || branch.address.ru,
            };
          }
        } catch (err) {
          if (isQuotaError(err)) {
            window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          }
          throw err;
        }
      }
      return null;
    };

    (async () => {
      setResolving(true);
      setHasResolveError(false);
      try {
        const results = await Promise.all(BRANCHES.map((branch) => findBranchPlace(branch)));
        if (cancelled) return;

        const valid = results.filter((r): r is ResolvedBranchPlace => r !== null);
        if (valid.length === 0) {
          setHasResolveError(true);
        } else {
          setResolvedPlaces(valid);
        }
      } catch {
        if (!cancelled) {
          setHasResolveError(true);
        }
      } finally {
        if (!cancelled) {
          setResolving(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [placesLib]);

  const handleFitBothBranches = useCallback(() => {
    if (!map || !coreLib || resolvedPlaces.length === 0) return;
    setUserOrigin(null);
    setRouteSummary(null);
    setRouteError('');
    const bounds = new coreLib.LatLngBounds();
    resolvedPlaces.forEach((item) => bounds.extend(item.location));
    map.fitBounds(bounds, 64);
  }, [map, coreLib, resolvedPlaces]);

  const handleRequestRoute = useCallback(() => {
    if (!navigator.geolocation) {
      setRouteError(t.map.geoUnsupported);
      return;
    }
    setGeoLoading(true);
    setRouteError('');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeoLoading(false);
        setUserOrigin({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      () => {
        setGeoLoading(false);
        setRouteError(t.map.geoDenied);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [t.map.geoUnsupported, t.map.geoDenied]);

  const handleClearRoute = useCallback(() => {
    setUserOrigin(null);
    setRouteSummary(null);
    setRouteError('');
  }, []);

  if (status === APILoadingStatus.FAILED || status === APILoadingStatus.AUTH_FAILURE) {
    return (
      <div className="h-[420px] sm:h-[460px] rounded-lg border border-white/[0.08] bg-[#151412] flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-7 h-7 text-[#C69C6D]/70 mb-3" strokeWidth={1.5} />
        <p className="text-sm font-medium text-[#F4F1EA]">{t.map.loadFailedTitle}</p>
        <p className="text-xs text-[#9C968B] mt-1.5 max-w-sm">{t.map.loadFailedDesc}</p>
      </div>
    );
  }

  if (resolving || resolvedPlaces.length === 0) {
    return (
      <div className="h-[420px] sm:h-[460px] rounded-lg border border-white/[0.08] bg-[#151412] flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-7 h-7 text-[#C69C6D]/70 mb-3" strokeWidth={1.5} />
        <p className="text-sm font-medium text-[#F4F1EA]">
          {hasResolveError ? t.map.resolveError : t.map.loading}
        </p>
      </div>
    );
  }

  const initialCenter =
    resolvedPlaces.find((p) => p.branch.id === selectedBranchId)?.location ||
    resolvedPlaces[0].location;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleFitBothBranches}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-md border border-white/[0.12] bg-[#151412] text-[#F4F1EA] hover:border-[#C69C6D]/70 transition-colors cursor-pointer"
          >
            <LocateFixed className="w-3.5 h-3.5 text-[#C69C6D]" />
            {t.map.bothBranchesBtn}
          </button>

          <button
            type="button"
            onClick={handleRequestRoute}
            disabled={geoLoading || routeLoading}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-md border border-white/[0.12] bg-[#151412] text-[#F4F1EA] hover:border-[#C69C6D]/70 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5 text-[#C69C6D]" />
            {geoLoading
              ? t.map.locatingBtn
              : routeLoading
                ? t.map.buildingRouteBtn
                : t.map.routeFromMeBtn}
          </button>

          {userOrigin && (
            <button
              type="button"
              onClick={handleClearRoute}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-medium rounded-md border border-white/[0.08] text-[#9C968B] hover:text-[#F4F1EA] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {t.map.resetBtn}
            </button>
          )}
        </div>

        {userOrigin && (
          <div className="inline-flex p-0.5 bg-[#151412] border border-white/[0.08] rounded-md">
            <button
              type="button"
              onClick={() => setTravelMode('DRIVING')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded transition-colors cursor-pointer ${
                travelMode === 'DRIVING'
                  ? 'bg-[#C69C6D] text-[#0C0C0B] font-semibold'
                  : 'text-[#9C968B] hover:text-[#F4F1EA]'
              }`}
            >
              <Car className="w-3.5 h-3.5" />
              {t.map.driving}
            </button>
            <button
              type="button"
              onClick={() => setTravelMode('WALKING')}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded transition-colors cursor-pointer ${
                travelMode === 'WALKING'
                  ? 'bg-[#C69C6D] text-[#0C0C0B] font-semibold'
                  : 'text-[#9C968B] hover:text-[#F4F1EA]'
              }`}
            >
              <Footprints className="w-3.5 h-3.5" />
              {t.map.walking}
            </button>
          </div>
        )}
      </div>

      {routeSummary && (
        <div className="px-4 py-2.5 rounded-md bg-[#181714] border border-[#C69C6D]/40 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="text-[#D5CFC4]">
            {t.map.routeTo}{' '}
            <strong className="text-[#F4F1EA]">
              {BRANCHES.find((b) => b.id === routeSummary.branchId)?.address[locale]}
            </strong>
          </span>
          <span className="font-mono text-[#C69C6D] tabular-nums">
            {(routeSummary.distanceMeters / 1000).toFixed(1)} {t.map.km} ·{' '}
            {Math.max(1, Math.round(routeSummary.durationMillis / 60000))} {t.map.min}
          </span>
        </div>
      )}

      {routeError && (
        <div className="px-4 py-2.5 rounded-md bg-[#2A1A1A] border border-[#C87A7A]/40 text-xs text-[#F2B8B8]">
          {routeError}
        </div>
      )}

      <div className="h-[420px] sm:h-[460px] w-full rounded-lg overflow-hidden border border-white/[0.1] bg-[#151412]">
        <GoogleMap
          mapId="DEMO_MAP_ID"
          colorScheme={ColorScheme.DARK}
          defaultCenter={initialCenter}
          defaultZoom={15}
          gestureHandling="greedy"
          streetViewControl={false}
          mapTypeControl={false}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{ width: '100%', height: '100%' }}
          onClick={() => setOpenInfoBranchId(null)}
        >
          {resolvedPlaces.map((item) => (
            <BranchMarker
              key={item.branch.id}
              locale={locale}
              item={item}
              isSelected={item.branch.id === selectedBranchId}
              isInfoOpen={openInfoBranchId === item.branch.id}
              onSelect={(id) => {
                onSelectBranch(id);
                setOpenInfoBranchId(id);
              }}
              onCloseInfo={() => setOpenInfoBranchId(null)}
              onBook={onBookBranch}
            />
          ))}

          {userOrigin && (
            <AdvancedMarker position={userOrigin} title={t.map.userLocationTitle} zIndex={900}>
              <Pin
                background="#F4F1EA"
                borderColor="#0C0C0B"
                glyphColor="#0C0C0B"
                scale={0.95}
              />
            </AdvancedMarker>
          )}

          <BishkekMapController
            locale={locale}
            resolvedPlaces={resolvedPlaces}
            selectedBranchId={selectedBranchId}
            userOrigin={userOrigin}
            travelMode={travelMode}
            onRouteComputed={setRouteSummary}
            onRouteError={setRouteError}
            onRouteLoadingChange={setRouteLoading}
          />
        </GoogleMap>
      </div>
    </div>
  );
}

export function BishkekMap(props: BishkekMapProps) {
  const t = TRANSLATIONS[props.locale];
  const apiKey =
    import.meta.env.VITE_GOOGLE_MAPS_API_KEY ||
    ((globalThis as Record<string, unknown>).GOOGLE_MAPS_API_KEY as string | undefined) ||
    '';

  if (!apiKey) {
    return (
      <div className="h-[420px] sm:h-[460px] rounded-lg border border-white/[0.08] bg-[#151412] flex flex-col items-center justify-center p-6 text-center">
        <MapPin className="w-7 h-7 text-[#C69C6D]/70 mb-3" strokeWidth={1.5} />
        <p className="text-sm font-medium text-[#F4F1EA]">{t.map.missingKeyTitle}</p>
        <p className="text-xs text-[#9C968B] mt-1.5 max-w-sm">{t.map.missingKeyDesc}</p>
      </div>
    );
  }

  return (
    <APIProvider
      apiKey={apiKey}
      libraries={['marker', 'places', 'routes']}
      language="ru"
      region="KG"
    >
      <BishkekMapInner {...props} />
    </APIProvider>
  );
}
