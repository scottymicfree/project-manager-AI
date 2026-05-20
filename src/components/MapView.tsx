import React, { useState, useEffect, useRef } from 'react';
import { APIProvider, Map, AdvancedMarker, Pin, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { Search, MapPin, X, ChevronDown, ChevronUp, AlertCircle, Loader } from 'lucide-react';
import { Project } from '../types';

const API_KEY = process.env.GOOGLE_MAPS_PLATFORM_KEY || '';
const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

interface MapViewProps {
  projects: Project[];
}

// ==========================================
// 1. Google Maps Search Panel
// ==========================================
function GoogleSearchPanel({ 
  query, 
  onPlaceSelect,
  selectedPlace,
  onClearPlace
}: { 
  query: string, 
  onPlaceSelect: (place: google.maps.places.Place) => void,
  selectedPlace: google.maps.places.Place | null,
  onClearPlace: () => void
}) {
  const placesLib = useMapsLibrary('places');
  const map = useMap();
  const [places, setPlaces] = useState<google.maps.places.Place[]>([]);
  const [isExpanded, setIsExpanded] = useState(true);

  useEffect(() => {
    if (!placesLib || !query) {
       setPlaces([]);
       return;
    }
    placesLib.Place.searchByText({
      textQuery: query,
      fields: ['id', 'displayName', 'location', 'formattedAddress'],
      locationBias: map?.getCenter(),
      maxResultCount: 8,
    }).then(({ places }) => {
      setPlaces(places);
      setIsExpanded(true);
    });
  }, [placesLib, query, map]);

  return (
    <>
      {(places.length > 0 || selectedPlace) && (
        <div className="bg-tech-panel border border-tech-line shadow-sm w-full mt-2 flex flex-col max-h-[60vh] overflow-hidden rounded-sm">
          <button 
             className="w-full flex justify-between items-center p-3 border-b border-tech-line bg-[#EEECE8] hover:bg-tech-hover"
             onClick={() => setIsExpanded(!isExpanded)}
          >
             <span className="text-xs font-bold font-mono tracking-wider uppercase">
                {selectedPlace ? 'Selected Location' : 'Search Results'} {places.length > 0 && !selectedPlace && `(${places.length})`}
             </span>
             {isExpanded ? <ChevronUp className="w-4 h-4 text-tech-muted" /> : <ChevronDown className="w-4 h-4 text-tech-muted" />}
          </button>
          
          {isExpanded && (
            <div className="overflow-y-auto max-h-[250px]">
              {selectedPlace ? (
                <div className="p-4 bg-tech-panel text-tech-ink">
                  <div className="flex justify-between items-start mb-2">
                     <h3 className="font-bold text-sm leading-tight pr-4">{selectedPlace.displayName}</h3>
                     <button onClick={onClearPlace} className="text-tech-muted hover:text-tech-ink shrink-0">
                       <X className="w-4 h-4" />
                     </button>
                  </div>
                  <div className="text-[11px] font-mono text-tech-muted mb-3 flex items-start gap-1">
                     <MapPin className="w-3 h-3 shrink-0 mt-0.5 inline-block text-tech-accent" />
                     {selectedPlace.formattedAddress}
                  </div>
                </div>
              ) : (
                places.map(p => (
                  <button 
                    key={p.id} 
                    onClick={() => {
                       if (map && p.location) {
                         map.setCenter(p.location);
                         map.setZoom(16);
                       }
                       onPlaceSelect(p);
                       setIsExpanded(true);
                    }}
                    className="w-full text-left p-3 border-b border-[#F0F0F0] hover:bg-tech-hover transition-colors flex items-start gap-3 last:border-b-0"
                  >
                    <MapPin className="w-4 h-4 text-tech-muted shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold text-sm text-tech-ink">{p.displayName}</div>
                      <div className="text-[10px] text-tech-muted font-mono mt-1">{p.formattedAddress}</div>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}

// ==========================================
// 2. Google Maps Content
// ==========================================
function GoogleMapContent() {
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedPlace, setSelectedPlace] = useState<google.maps.places.Place | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchInput), 500);
    return () => clearTimeout(timer);
  }, [searchInput]);

  return (
    <>
      <div className="absolute top-4 left-4 md:left-6 z-10 w-full max-w-sm pr-4 md:pr-0">
         <div className="bg-tech-panel border border-tech-line flex items-center w-full px-3 py-2.5 shadow-sm">
           <Search className="w-4 h-4 text-tech-muted mr-2" />
           <input 
             type="text" 
             placeholder="Search Google maps..."
             className="bg-transparent border-none outline-none text-sm w-full font-mono text-tech-ink"
             value={searchInput}
             onChange={e => {
               setSearchInput(e.target.value);
               if (selectedPlace) setSelectedPlace(null);
             }}
           />
           {searchInput && (
             <button onClick={() => { setSearchInput(''); setDebouncedQuery(''); setSelectedPlace(null); }} className="ml-2 text-tech-muted hover:text-tech-ink">
               <X className="w-4 h-4" />
             </button>
           )}
         </div>

         <GoogleSearchPanel 
            query={debouncedQuery} 
            selectedPlace={selectedPlace}
            onClearPlace={() => setSelectedPlace(null)}
            onPlaceSelect={(p) => {
               setSelectedPlace(p);
            }} 
         />
      </div>

      <div className="w-full h-full">
        <Map
          defaultCenter={{lat: 39.8283, lng: -98.5795}}
          defaultZoom={4}
          mapId="LUCY_BUILD_MAP"
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          style={{width: '100%', height: '100%'}}
          disableDefaultUI={true}
        >
          {selectedPlace && selectedPlace.location && (
            <AdvancedMarker position={selectedPlace.location} title={selectedPlace.displayName}>
              <Pin background="#141414" glyphColor="#FFF" borderColor="#141414" />
            </AdvancedMarker>
          )}
        </Map>
      </div>
    </>
  );
}

// ==========================================
// 3. Leaflet OpenStreetMap Fallback
// ==========================================
function LeafletMapContent({ projects }: { projects: Project[] }) {
  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedResult, setSelectedResult] = useState<any | null>(null);
  const [searching, setSearching] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);

  const mapRef = useRef<any>(null);
  const searchMarkerRef = useRef<any>(null);
  const projectMarkersRef = useRef<any[]>([]);

  // Dynamically load Leaflet CDN files
  useEffect(() => {
    if ((window as any).L) {
      setLeafletLoaded(true);
      return;
    }

    const cssLink = document.createElement('link');
    cssLink.rel = 'stylesheet';
    cssLink.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(cssLink);

    const jsScript = document.createElement('script');
    jsScript.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    jsScript.async = true;
    jsScript.onload = () => {
      setLeafletLoaded(true);
    };
    document.head.appendChild(jsScript);
  }, []);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!leafletLoaded) return;
    const L = (window as any).L;
    if (!L) return;

    const map = L.map('leaflet-map-container', {
      zoomControl: false
    }).setView([39.8283, -98.5795], 4);

    // Render clean OSM map tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap'
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    // Map projects to lat/lng pins (simulated geo-locations based on project ids)
    const siteLocations: { [key: string]: [number, number] } = {
      'P-101': [41.8781, -87.6298],   // Chicago
      'P-102': [39.7392, -104.9903],  // Denver
      'P-103': [44.9778, -93.2650],   // Minneapolis
    };

    projectMarkersRef.current = [];

    projects.forEach(project => {
      const coords = siteLocations[project.id] || [40.7128, -74.0060]; // default NYC
      
      const pinIcon = L.divIcon({
        className: 'leaflet-custom-pin',
        html: `
          <div style="
            background-color: #141414;
            color: #FFF;
            width: 32px;
            height: 32px;
            border-radius: 50%;
            border: 2px solid #F27D26;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: bold;
            font-size: 10px;
            box-shadow: 0 2px 6px rgba(0,0,0,0.3);
          ">
            ${project.id.replace('P-', '')}
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const marker = L.marker(coords, { icon: pinIcon }).addTo(map);
      marker.bindPopup(`
        <div style="font-family: sans-serif; padding: 4px; min-width: 160px; color: #141414;">
          <h4 style="margin: 0 0 4px 0; font-weight: bold; font-size: 13px; font-family: monospace;">${project.id}: ${project.name}</h4>
          <p style="margin: 0 0 6px 0; font-size: 11px; color: #666;">Type: ${project.type}</p>
          <div style="display: flex; justify-content: space-between; font-size: 10px; border-top: 1px solid #EEE; pt: 4px; font-weight: bold;">
            <span>BUDGET:</span>
            <span style="color: #F27D26;">$${project.budget.toLocaleString()}</span>
          </div>
        </div>
      `);

      projectMarkersRef.current.push({ id: project.id, marker });
    });

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [leafletLoaded, projects]);

  const triggerSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;

    setSearching(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchInput)}&limit=5`);
      const data = await res.json();
      setSearchResults(data);
      setSelectedResult(null);
      setIsExpanded(true);
    } catch (err) {
      console.error("OSM Nominatim Geocoder Error: ", err);
    } finally {
      setSearching(false);
    }
  };

  const handleSelectResult = (result: any) => {
    const lat = parseFloat(result.lat);
    const lon = parseFloat(result.lon);
    setSelectedResult(result);
    setSearchResults([]);

    if (mapRef.current) {
      const L = (window as any).L;
      const map = mapRef.current;
      map.setView([lat, lon], 14);

      if (searchMarkerRef.current) {
        map.removeLayer(searchMarkerRef.current);
      }

      // Add a customized orange search marker
      const searchIcon = L.divIcon({
        className: 'leaflet-search-pin',
        html: `<div style="background-color: #F27D26; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.4);"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      });

      searchMarkerRef.current = L.marker([lat, lon], { icon: searchIcon }).addTo(map);
      searchMarkerRef.current.bindPopup(`
        <div style="font-family: sans-serif; padding: 4px; max-width: 200px; color: #141414;">
          <h4 style="margin: 0 0 2px 0; font-weight: bold; font-size: 12px;">${result.display_name.split(',')[0]}</h4>
          <p style="margin: 0; font-size: 10px; color: #666;">Geocoded Address</p>
        </div>
      `).openPopup();
    }
  };

  return (
    <>
      {/* Search Bar Overlay */}
      <div className="absolute top-4 left-4 md:left-6 z-[1000] w-full max-w-sm pr-4 md:pr-0">
        <form onSubmit={triggerSearch} className="bg-tech-panel border border-tech-line flex items-center w-full px-3 py-2.5 shadow-sm">
          <Search className="w-4 h-4 text-tech-muted mr-2" />
          <input 
            type="text" 
            placeholder="Search city, address or state..."
            className="bg-transparent border-none outline-none text-sm w-full font-mono text-tech-ink placeholder:text-tech-muted/80"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
          />
          {searching ? (
             <Loader className="w-4 h-4 text-tech-accent animate-spin ml-2" />
          ) : searchInput && (
            <button 
              type="button" 
              onClick={() => { setSearchInput(''); setSearchResults([]); setSelectedResult(null); }} 
              className="ml-2 text-tech-muted hover:text-tech-ink"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </form>

        {/* Results / Selected Container */}
        {(searchResults.length > 0 || selectedResult) && (
          <div className="bg-tech-panel border border-tech-line shadow-md w-full mt-2 flex flex-col max-h-[60vh] overflow-hidden rounded-sm">
            <button 
               className="w-full flex justify-between items-center p-3 border-b border-tech-line bg-[#EEECE8] hover:bg-tech-hover"
               onClick={() => setIsExpanded(!isExpanded)}
            >
               <span className="text-xs font-bold font-mono tracking-wider uppercase text-tech-ink">
                  {selectedResult ? 'Selected Location' : 'Search Results'} {searchResults.length > 0 && !selectedResult && `(${searchResults.length})`}
               </span>
               {isExpanded ? <ChevronUp className="w-4 h-4 text-tech-muted" /> : <ChevronDown className="w-4 h-4 text-tech-muted" />}
            </button>
            
            {isExpanded && (
              <div className="overflow-y-auto max-h-[220px]">
                {selectedResult ? (
                  <div className="p-4 bg-tech-panel text-tech-ink">
                    <div className="flex justify-between items-start mb-2">
                       <h3 className="font-bold text-sm leading-tight pr-4 font-sans">{selectedResult.display_name.split(',')[0]}</h3>
                       <button onClick={() => setSelectedResult(null)} className="text-tech-muted hover:text-tech-ink shrink-0">
                         <X className="w-4 h-4" />
                       </button>
                    </div>
                    <div className="text-[11px] font-mono text-tech-muted flex items-start gap-1">
                       <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-tech-accent" />
                       {selectedResult.display_name}
                    </div>
                  </div>
                ) : (
                  searchResults.map((r, idx) => (
                    <button 
                      key={idx} 
                      type="button"
                      onClick={() => handleSelectResult(r)}
                      className="w-full text-left p-3 border-b border-[#F0F0F0] hover:bg-tech-hover transition-colors flex items-start gap-3 last:border-b-0 text-tech-ink"
                    >
                      <MapPin className="w-4 h-4 text-tech-muted shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-xs text-tech-ink">{r.display_name.split(',')[0]}</div>
                        <div className="text-[9px] text-tech-muted font-mono mt-0.5 truncate max-w-[280px]" title={r.display_name}>{r.display_name}</div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Actual Map Container */}
      <div id="leaflet-map-container" className="w-full h-full bg-[#EEECE8] z-0">
        {!leafletLoaded && (
          <div className="w-full h-full flex items-center justify-center font-mono text-xs text-tech-muted gap-2">
            <Loader className="w-4 h-4 animate-spin text-tech-accent" />
            LOADING OPENSTREETMAP INTERFACES...
          </div>
        )}
      </div>
    </>
  );
}

// ==========================================
// 4. Main Exported View Component
// ==========================================
export function MapView({ projects = [] }: MapViewProps) {
  return (
    <div className="w-full h-full flex flex-col gap-4 animation-fade-in text-tech-ink">
      <h2 className="theme-header shrink-0">Site Locator & Map Bridge</h2>

      <div className="flex-1 bg-[#E4E3E0] border border-tech-line relative flex flex-col min-h-[400px]">
        {hasValidKey ? (
          <APIProvider apiKey={API_KEY} version="weekly">
             <GoogleMapContent />
          </APIProvider>
        ) : (
          <LeafletMapContent projects={projects} />
        )}
      </div>
    </div>
  );
}
