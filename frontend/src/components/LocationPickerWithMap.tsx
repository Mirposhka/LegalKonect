import React, { useState, useEffect, useRef, memo } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Search, Lock, Unlock, Crosshair, RotateCcw, MapPin } from 'lucide-react';
import {
  DEFAULT_CENTER,
  MapboxPlace,
  getMapboxToken,
  reverseGeocodeMapbox,
  searchMapboxPlaces,
} from '../services/mapbox';

interface LocationPickerWithMapProps {
  initialLat?: number;
  initialLng?: number;
  initialAddress?: string;
  onLocationChange: (lat: number, lng: number, address: string) => void;
}

const LocationPickerWithMap: React.FC<LocationPickerWithMapProps> = ({
  initialLat,
  initialLng,
  initialAddress,
  onLocationChange,
}) => {
  const token = getMapboxToken();

  const parseLat = initialLat !== undefined && initialLat !== null ? Number(initialLat) : null;
  const parseLng = initialLng !== undefined && initialLng !== null ? Number(initialLng) : null;
  const hasValidCoords =
    parseLat !== null &&
    parseLng !== null &&
    !Number.isNaN(parseLat) &&
    !Number.isNaN(parseLng) &&
    parseLat >= -90 &&
    parseLat <= 90 &&
    parseLng >= -180 &&
    parseLng <= 180;

  const [markerPosition, setMarkerPosition] = useState<{ lat: number; lng: number } | null>(
    hasValidCoords && parseLat !== null && parseLng !== null
      ? { lat: parseLat, lng: parseLng }
      : null
  );
  const [address, setAddress] = useState(initialAddress || '');
  const [isMapLocked, setIsMapLocked] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [suggestions, setSuggestions] = useState<MapboxPlace[]>([]);
  const [searching, setSearching] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  const [savedLocation] = useState({
    lat: hasValidCoords && parseLat !== null ? parseLat : null,
    lng: hasValidCoords && parseLng !== null ? parseLng : null,
    address: initialAddress || '',
  });

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const markerRef = useRef<mapboxgl.Marker | null>(null);
  const lockedRef = useRef(isMapLocked);
  const onLocationChangeRef = useRef(onLocationChange);
  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    lockedRef.current = isMapLocked;
  }, [isMapLocked]);

  useEffect(() => {
    onLocationChangeRef.current = onLocationChange;
  }, [onLocationChange]);

  const placeMarker = (lat: number, lng: number) => {
    if (!mapRef.current) return;
    if (!markerRef.current) {
      markerRef.current = new mapboxgl.Marker({
        color: '#133A29',
        draggable: !lockedRef.current,
      })
        .setLngLat([lng, lat])
        .addTo(mapRef.current);

      markerRef.current.on('dragend', async () => {
        if (lockedRef.current || !markerRef.current) return;
        const pos = markerRef.current.getLngLat();
        setMarkerPosition({ lat: pos.lat, lng: pos.lng });
        const resolved = await reverseGeocodeMapbox(pos.lat, pos.lng);
        setAddress(resolved);
        onLocationChangeRef.current(pos.lat, pos.lng, resolved);
      });
    } else {
      markerRef.current.setLngLat([lng, lat]);
    }
  };

  // Initialize Mapbox GL map
  useEffect(() => {
    if (!token || !mapContainerRef.current) return;

    mapboxgl.accessToken = token;
    const startCenter =
      hasValidCoords && parseLat !== null && parseLng !== null
        ? ([parseLng, parseLat] as [number, number])
        : ([DEFAULT_CENTER.lng, DEFAULT_CENTER.lat] as [number, number]);

    const map = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: 'mapbox://styles/mapbox/streets-v12',
      center: startCenter,
      zoom: hasValidCoords ? 15 : 13,
      interactive: false,
    });

    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'top-right');

    map.on('error', (e) => {
      if (e?.error?.message?.toLowerCase().includes('access token') || (e?.error as any)?.status === 401) {
        setMapError('Invalid Mapbox access token. Please verify REACT_APP_MAPBOX_ACCESS_TOKEN in frontend/.env.');
      }
    });

    map.on('click', async (e) => {
      if (lockedRef.current) return;
      const lat = e.lngLat.lat;
      const lng = e.lngLat.lng;
      setMarkerPosition({ lat, lng });
      placeMarker(lat, lng);
      const resolved = await reverseGeocodeMapbox(lat, lng);
      setAddress(resolved);
      onLocationChangeRef.current(lat, lng, resolved);
    });

    mapRef.current = map;

    if (hasValidCoords && parseLat !== null && parseLng !== null) {
      placeMarker(parseLat, parseLng);
    }

    return () => {
      markerRef.current?.remove();
      markerRef.current = null;
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // Toggle map pan/zoom & marker dragging when lock state changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const handlers = [
      map.dragPan,
      map.scrollZoom,
      map.boxZoom,
      map.doubleClickZoom,
      map.touchZoomRotate,
      map.keyboard,
    ];

    handlers.forEach((h) => (isMapLocked ? h.disable() : h.enable()));
    markerRef.current?.setDraggable(!isMapLocked);

    if (isMapLocked) {
      setSuggestions([]);
    }
  }, [isMapLocked]);

  // Debounced Mapbox Geocoding autocomplete
  useEffect(() => {
    if (isMapLocked || !token || searchInput.trim().length < 2) {
      setSuggestions([]);
      setSearching(false);
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const results = await searchMapboxPlaces(searchInput, controller.signal);
        setSuggestions(results);
      } catch {
        // Ignore abort errors
      } finally {
        setSearching(false);
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchInput, isMapLocked, token]);

  // Close autocomplete dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSuggestions([]);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectSuggestion = (place: MapboxPlace) => {
    setMarkerPosition({ lat: place.lat, lng: place.lng });
    setAddress(place.place_name);
    setSearchInput('');
    setSuggestions([]);
    placeMarker(place.lat, place.lng);
    mapRef.current?.flyTo({ center: [place.lng, place.lat], zoom: 16, essential: true });
    onLocationChange(place.lat, place.lng, place.place_name);
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = Number(position.coords.latitude);
        const lng = Number(position.coords.longitude);
        setMarkerPosition({ lat, lng });
        placeMarker(lat, lng);
        mapRef.current?.flyTo({ center: [lng, lat], zoom: 17, essential: true });
        const resolved = await reverseGeocodeMapbox(lat, lng);
        setAddress(resolved);
        onLocationChange(lat, lng, resolved);
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          alert('Location access denied. Please enable location permissions in your browser settings.');
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          alert('Location information is unavailable. Please try again or search manually.');
        } else if (error.code === error.TIMEOUT) {
          alert('Location request timed out. Please try again.');
        } else {
          alert('Could not get your current location. Please search or click on the map.');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  };

  const resetToSavedLocation = () => {
    if (savedLocation.lat === null || savedLocation.lng === null) return;
    setMarkerPosition({ lat: savedLocation.lat, lng: savedLocation.lng });
    setAddress(savedLocation.address);
    setSearchInput('');
    setSuggestions([]);
    placeMarker(savedLocation.lat, savedLocation.lng);
    mapRef.current?.flyTo({
      center: [savedLocation.lng, savedLocation.lat],
      zoom: 15,
      essential: true,
    });
    onLocationChange(savedLocation.lat, savedLocation.lng, savedLocation.address);
  };

  const hasUnsavedChanges =
    markerPosition &&
    savedLocation.lat !== null &&
    savedLocation.lng !== null &&
    (Math.abs(markerPosition.lat - savedLocation.lat) > 0.000001 ||
      Math.abs(markerPosition.lng - savedLocation.lng) > 0.000001);

  if (!token) {
    return (
      <div className="bg-brass-50 border border-brass-200 rounded-xl p-4">
        <p className="text-sm text-ink">
          Mapbox token is not configured. Paste your public token into{' '}
          <code className="bg-white border border-line px-1.5 py-0.5 rounded text-xs font-mono">
            REACT_APP_MAPBOX_ACCESS_TOKEN
          </code>{' '}
          in <code className="bg-white border border-line px-1.5 py-0.5 rounded text-xs font-mono">frontend/.env</code> and restart the frontend dev server.
        </p>
      </div>
    );
  }

  if (mapError) {
    return (
      <div className="bg-oxblood-50 border border-oxblood-100 rounded-xl p-4">
        <p className="text-sm text-oxblood-700">{mapError}</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Search and Controls Row */}
      <div className="flex flex-wrap sm:flex-nowrap gap-2">
        <div ref={searchBoxRef} className="flex-1 min-w-[200px] relative">
          <div className="relative">
            <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={isMapLocked ? 'Click "Edit" to search or move pin' : 'Search Philippine address or landmark...'}
              disabled={isMapLocked}
              className={`w-full pl-9 pr-3 py-2 border border-line rounded-lg text-sm text-ink placeholder-ink-subtle focus:outline-none focus:ring-2 focus:ring-chambers-800/15 focus:border-chambers-800 transition-colors ${
                isMapLocked ? 'bg-canvas cursor-not-allowed text-ink-subtle' : 'bg-white'
              }`}
            />
          </div>

          {!isMapLocked && (suggestions.length > 0 || searching) && (
            <div className="absolute left-0 right-0 mt-1 bg-white border border-line rounded-lg shadow-card z-30 overflow-hidden">
              {searching && suggestions.length === 0 ? (
                <div className="px-3.5 py-2.5 text-xs text-ink-subtle">Searching locations...</div>
              ) : (
                <ul className="divide-y divide-line max-h-56 overflow-y-auto">
                  {suggestions.map((place) => (
                    <li key={place.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectSuggestion(place)}
                        className="w-full text-left px-3.5 py-2.5 text-xs sm:text-sm text-ink hover:bg-canvas transition-colors flex items-start gap-2"
                      >
                        <MapPin className="w-4 h-4 text-chambers-800 shrink-0 mt-0.5" />
                        <span className="line-clamp-2">{place.place_name}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsMapLocked((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
            isMapLocked
              ? 'bg-chambers-800 text-white hover:bg-chambers-900'
              : 'bg-brass-500 text-white hover:bg-brass-600'
          }`}
        >
          {isMapLocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
          {isMapLocked ? 'Edit' : 'Lock'}
        </button>

        <button
          type="button"
          onClick={getCurrentLocation}
          className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-line text-ink rounded-lg hover:border-chambers-700 transition-colors text-xs sm:text-sm font-semibold"
          title="Use current GPS location"
        >
          <Crosshair className="w-3.5 h-3.5 text-brass-600" />
          <span className="hidden sm:inline">Current</span>
        </button>

        {hasUnsavedChanges && !isMapLocked && (
          <button
            type="button"
            onClick={resetToSavedLocation}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-canvas border border-line text-ink rounded-lg hover:bg-line/70 transition-colors text-xs sm:text-sm font-semibold"
            title="Reset to saved location"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        )}
      </div>

      {/* Mapbox Canvas */}
      <div
        className={`border border-line rounded-xl overflow-hidden relative ${
          isMapLocked ? 'cursor-not-allowed' : 'cursor-crosshair'
        }`}
      >
        {isMapLocked && (
          <div className="absolute inset-0 bg-ink/5 z-10 flex items-center justify-center pointer-events-none">
            <div className="bg-white/95 px-3 py-1.5 rounded-lg shadow-soft border border-line">
              <p className="text-xs font-medium text-ink-muted flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-brass-600" />
                Click &ldquo;Edit&rdquo; to search or pin location
              </p>
            </div>
          </div>
        )}
        <div ref={mapContainerRef} className="w-full h-[280px]" />
      </div>

      {/* Selected Address Display */}
      {markerPosition && address && (
        <div className="flex items-start gap-2.5 p-3 bg-canvas border border-line rounded-lg">
          <MapPin className="w-4 h-4 text-chambers-800 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-ink truncate">{address}</p>
            <p className="text-xs text-ink-subtle mt-0.5 tabular-nums">
              {Number(markerPosition.lat).toFixed(6)}, {Number(markerPosition.lng).toFixed(6)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default memo(LocationPickerWithMap);
