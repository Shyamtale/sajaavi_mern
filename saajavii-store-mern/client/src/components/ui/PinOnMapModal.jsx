import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Search, 
  MapPin, 
  Navigation, 
  Check, 
  Home, 
  Briefcase, 
  Building2, 
  Loader2,
  AlertCircle
} from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Default center: Mumbai / Central India coordinates
const DEFAULT_CENTER = [19.0760, 72.8777];
const DEFAULT_ZOOM = 16;

const PinOnMapModal = ({ isOpen, onClose, onSelectLocation, initialAddress = '' }) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  
  // Search query & live suggestions
  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isReverseGeocoding, setIsReverseGeocoding] = useState(false);
  const [isLocatingUser, setIsLocatingUser] = useState(false);
  const [isMapMoving, setIsMapMoving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Selected address state
  const [currentCoords, setCurrentCoords] = useState(DEFAULT_CENTER);
  const [detectedAddress, setDetectedAddress] = useState('');
  const [flatBuilding, setFlatBuilding] = useState('');
  const [streetLandmark, setStreetLandmark] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [addressLabel, setAddressLabel] = useState('Home');

  // Search debounce ref
  const searchTimeoutRef = useRef(null);
  const moveEndTimeoutRef = useRef(null);

  // Initialize Leaflet Map once modal opens
  useEffect(() => {
    if (!isOpen) return;

    const timer = setTimeout(() => {
      if (!mapContainerRef.current) return;

      if (!mapInstanceRef.current) {
        const map = L.map(mapContainerRef.current, {
          center: currentCoords,
          zoom: DEFAULT_ZOOM,
          zoomControl: false,
        });

        // Crisp, high-contrast OpenStreetMap Carto tiles
        L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          maxZoom: 19,
          subdomains: 'abcd',
        }).addTo(map);

        L.control.zoom({ position: 'bottomright' }).addTo(map);

        // When user drags / moves map, update pin bounce state and reverse geocode
        map.on('movestart', () => {
          setIsMapMoving(true);
        });

        map.on('moveend', () => {
          setIsMapMoving(false);
          const center = map.getCenter();
          setCurrentCoords([center.lat, center.lng]);

          // Debounce reverse geocoding on drag end
          if (moveEndTimeoutRef.current) clearTimeout(moveEndTimeoutRef.current);
          moveEndTimeoutRef.current = setTimeout(() => {
            reverseGeocode(center.lat, center.lng);
          }, 350);
        });

        mapInstanceRef.current = map;

        // Perform initial reverse lookup or geolocation
        if (navigator.geolocation) {
          handleLocateCurrentPosition(map);
        } else {
          reverseGeocode(DEFAULT_CENTER[0], DEFAULT_CENTER[1]);
        }
      } else {
        mapInstanceRef.current.invalidateSize();
      }
    }, 150);

    return () => {
      clearTimeout(timer);
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
      if (moveEndTimeoutRef.current) clearTimeout(moveEndTimeoutRef.current);
    };
  }, [isOpen]);

  // Clean up map instance when modal unmounts
  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Reverse Geocoding with OpenStreetMap Nominatim
  const reverseGeocode = async (lat, lon) => {
    setIsReverseGeocoding(true);
    setErrorMsg('');
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1`
      );
      const data = await res.json();

      if (data && data.address) {
        const a = data.address;
        const bldg = a.house_number || a.building || a.apartment || a.amenity || a.office || '';
        const street = [a.road, a.residential || a.suburb || a.neighbourhood].filter(Boolean).join(', ');
        const cty = a.city || a.town || a.village || a.county || a.state_district || '';
        const st = a.state || '';
        const pc = a.postcode || '';

        setDetectedAddress(data.display_name || '');
        if (bldg && !flatBuilding) setFlatBuilding(bldg);
        setStreetLandmark(street || (data.display_name ? data.display_name.split(',')[0] : ''));
        setCity(cty);
        setStateName(st);
        setPincode(pc);
      } else {
        setDetectedAddress(`${lat.toFixed(5)}, ${lon.toFixed(5)}`);
      }
    } catch (err) {
      console.warn('Reverse geocoding warning:', err);
      // Non-blocking fallback
    } finally {
      setIsReverseGeocoding(false);
    }
  };

  // Live Places Autocomplete (Photon API - fast, OpenStreetMap powered, India-friendly)
  const handleSearchChange = (query) => {
    setSearchQuery(query);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (!query.trim() || query.length < 2) {
      setSuggestions([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        // Bias search towards current location if available
        const [lat, lon] = currentCoords;
        const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=6&lat=${lat}&lon=${lon}`;
        const res = await fetch(url);
        const data = await res.json();

        if (data && Array.isArray(data.features)) {
          const mapped = data.features.map(f => {
            const props = f.properties || {};
            const [lng, lat] = f.geometry.coordinates;
            const title = props.name || props.street || '';
            const subtitle = [props.street, props.district || props.city, props.state, props.postcode, props.country]
              .filter(Boolean)
              .join(', ');
            return {
              id: `${lat}_${lng}_${Math.random()}`,
              name: title || subtitle.split(',')[0],
              fullText: subtitle,
              lat,
              lng,
              postcode: props.postcode || '',
              city: props.city || props.district || '',
              state: props.state || '',
            };
          });
          setSuggestions(mapped);
        }
      } catch (err) {
        console.warn('Autocomplete search failed:', err);
      } finally {
        setIsSearching(false);
      }
    }, 280);
  };

  // Jump to selected suggestion
  const handleSelectSuggestion = (item) => {
    setSearchQuery(item.name);
    setSuggestions([]);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([item.lat, item.lng], 17, { duration: 1.2 });
    }
    setCurrentCoords([item.lat, item.lng]);
    if (item.postcode) setPincode(item.postcode);
    if (item.city) setCity(item.city);
    if (item.state) setStateName(item.state);
    reverseGeocode(item.lat, item.lng);
  };

  // "Use Current Location" GPS trigger
  const handleLocateCurrentPosition = (mapOverride) => {
    const map = mapOverride || mapInstanceRef.current;
    setIsLocatingUser(true);
    setErrorMsg('');

    if (!navigator.geolocation) {
      fallbackToIp(map);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCurrentCoords([latitude, longitude]);
        if (map) {
          map.flyTo([latitude, longitude], 17, { duration: 1.2 });
        }
        reverseGeocode(latitude, longitude);
        setIsLocatingUser(false);
      },
      (err) => {
        console.warn('Browser GPS permission error, falling back to IP:', err);
        fallbackToIp(map);
      },
      { enableHighAccuracy: true, timeout: 7000, maximumAge: 30000 }
    );
  };

  const fallbackToIp = async (map) => {
    try {
      const res = await fetch('https://ipwho.is/');
      const data = await res.json();
      if (data && data.success && data.latitude && data.longitude) {
        setCurrentCoords([data.latitude, data.longitude]);
        if (map) {
          map.flyTo([data.latitude, data.longitude], 15, { duration: 1.2 });
        }
        reverseGeocode(data.latitude, data.longitude);
      } else {
        setErrorMsg('Please pan the map or search your locality above.');
      }
    } catch {
      setErrorMsg('Could not detect location. Please use the search bar above.');
    } finally {
      setIsLocatingUser(false);
    }
  };

  // Confirm delivery address
  const handleConfirm = () => {
    const parts = [];
    if (flatBuilding.trim()) parts.push(flatBuilding.trim());
    if (streetLandmark.trim()) parts.push(streetLandmark.trim());
    if (city.trim()) parts.push(city.trim());

    let statePin = stateName.trim();
    if (pincode.trim()) {
      statePin = statePin ? `${statePin} - ${pincode.trim()}` : pincode.trim();
    }
    if (statePin) parts.push(statePin);

    const fullAddress = parts.join(', ') || detectedAddress;

    if (!fullAddress.trim()) {
      setErrorMsg('Please select a valid location on the map.');
      return;
    }

    onSelectLocation({
      address: fullAddress,
      flatBuilding: flatBuilding.trim(),
      streetLandmark: streetLandmark.trim(),
      city: city.trim(),
      stateName: stateName.trim(),
      pincode: pincode.trim(),
      lat: currentCoords[0],
      lng: currentCoords[1],
      label: addressLabel,
    });

    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-white rounded-lg shadow-2xl overflow-hidden flex flex-col max-h-[92vh] border border-border/80">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border/60 bg-white z-20">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
              <MapPin size={18} />
            </div>
            <div>
              <h3 className="font-headline font-bold text-sm uppercase tracking-wider text-primary">
                Pin Delivery Location
              </h3>
              <p className="text-[10px] text-gray-500 font-sans">
                Drag the map to position the pin exactly at your doorstep
              </p>
            </div>
          </div>
          <button 
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Live Search Bar Overlay (Swiggy / Blinkit Standard) */}
        <div className="relative px-4 py-3 bg-white/95 border-b border-border/40 z-20">
          <div className="relative flex items-center">
            <Search size={16} className="absolute left-3.5 text-gray-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search area, landmark or society (e.g. Hiranandani, MG Road)..."
              className="w-full pl-10 pr-10 py-2.5 text-xs bg-gray-50 border border-gray-200 rounded-md focus:outline-none focus:border-primary focus:bg-white transition-all shadow-inner"
            />
            {isSearching ? (
              <Loader2 size={16} className="absolute right-3.5 text-primary animate-spin" />
            ) : searchQuery ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSuggestions([]);
                }}
                className="absolute right-3 text-gray-400 hover:text-gray-600"
              >
                <X size={14} />
              </button>
            ) : null}
          </div>

          {/* Autocomplete Dropdown List */}
          {suggestions.length > 0 && (
            <div className="absolute left-4 right-4 top-full mt-1 bg-white border border-border/80 rounded-md shadow-xl max-h-56 overflow-y-auto z-30 divide-y divide-gray-100">
              {suggestions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectSuggestion(item)}
                  className="w-full text-left px-4 py-2.5 hover:bg-primary/5 transition-colors flex items-start gap-3 group"
                >
                  <MapPin size={16} className="text-gray-400 group-hover:text-primary shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-gray-800 truncate group-hover:text-primary">
                      {item.name}
                    </p>
                    <p className="text-[10px] text-gray-400 truncate">
                      {item.fullText}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Map View with Fixed Doorstep Pin (Swiggy / Blinkit Standard) */}
        <div className="relative flex-1 min-h-[260px] sm:min-h-[300px] w-full bg-gray-100 overflow-hidden">
          <div ref={mapContainerRef} className="w-full h-full" />

          {/* Centered Doorstep Pin with Drop Shadow & Bounce */}
          <div className="absolute inset-0 pointer-events-none z-10 flex items-center justify-center">
            <div className={`relative flex flex-col items-center transition-transform duration-200 ${
              isMapMoving ? '-translate-y-4 scale-110' : '-translate-y-2'
            }`}>
              {/* Tooltip bubble */}
              <div className="mb-1 px-2.5 py-1 bg-gray-900/90 text-white text-[10px] font-headline tracking-wider uppercase rounded-full shadow-lg whitespace-nowrap animate-pulse">
                {isReverseGeocoding ? 'Detecting address...' : 'Order will be delivered here'}
              </div>
              
              {/* Pin Icon */}
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center shadow-2xl border-2 border-white ring-4 ring-primary/20">
                  <MapPin size={22} className="fill-current text-white" />
                </div>
              </div>

              {/* Pin Shadow on Ground */}
              <div className={`w-3.5 h-1.5 bg-black/30 rounded-full blur-[1px] transition-all duration-200 mt-1 ${
                isMapMoving ? 'scale-75 opacity-30' : 'scale-100 opacity-70'
              }`} />
            </div>
          </div>

          {/* Floating Action Button: Use Current Location */}
          <button
            type="button"
            onClick={() => handleLocateCurrentPosition()}
            disabled={isLocatingUser}
            className="absolute bottom-4 left-4 z-10 bg-white/95 hover:bg-white text-gray-800 text-[11px] font-headline font-bold uppercase tracking-wider px-3.5 py-2.5 rounded-full shadow-lg border border-border/60 flex items-center gap-2 hover:text-primary transition-all active:scale-95 disabled:opacity-60"
          >
            {isLocatingUser ? (
              <Loader2 size={14} className="animate-spin text-primary" />
            ) : (
              <Navigation size={14} className="text-emerald-600 fill-emerald-600" />
            )}
            <span>{isLocatingUser ? 'Locating...' : 'Use Current Location'}</span>
          </button>
        </div>

        {/* Address Confirmation Drawer */}
        <div className="p-4 sm:p-5 bg-white border-t border-border/60 space-y-3 z-20">
          {errorMsg && (
            <div className="p-2.5 bg-red-50 text-red-700 text-[11px] font-sans rounded border border-red-200 flex items-center gap-2">
              <AlertCircle size={14} className="shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Detected Locality Preview */}
          <div className="flex items-start gap-2.5 p-3 bg-gray-50/80 rounded-md border border-gray-100">
            <MapPin size={16} className="text-primary shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-headline font-bold uppercase tracking-widest text-gray-400">
                Selected Location
              </p>
              <p className="text-xs text-gray-800 font-medium line-clamp-2 leading-relaxed">
                {isReverseGeocoding ? (
                  <span className="text-gray-400 italic">Fetching street address...</span>
                ) : (
                  detectedAddress || 'Move the pin to select delivery point'
                )}
              </p>
            </div>
          </div>

          {/* House / Flat & Landmark fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[9px] font-headline font-bold uppercase tracking-widest text-gray-500 mb-1">
                House / Flat / Floor No. <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={flatBuilding}
                onChange={(e) => setFlatBuilding(e.target.value)}
                placeholder="e.g. Flat 302, Wing B"
                className="w-full px-3 py-2 text-xs border border-border/80 rounded focus:outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="block text-[9px] font-headline font-bold uppercase tracking-widest text-gray-500 mb-1">
                Landmark / Street (Optional)
              </label>
              <input
                type="text"
                value={streetLandmark}
                onChange={(e) => setStreetLandmark(e.target.value)}
                placeholder="e.g. Near HDFC Bank ATM"
                className="w-full px-3 py-2 text-xs border border-border/80 rounded focus:outline-none focus:border-primary"
              />
            </div>
          </div>

          {/* Save As Chips (Home, Work, Other) */}
          <div className="flex items-center justify-between pt-1">
            <span className="text-[10px] font-headline font-bold uppercase tracking-widest text-gray-500">
              Save As:
            </span>
            <div className="flex items-center gap-2">
              {[
                { label: 'Home', icon: Home },
                { label: 'Work', icon: Briefcase },
                { label: 'Other', icon: Building2 },
              ].map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setAddressLabel(label)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-headline font-bold uppercase tracking-wider transition-colors border ${
                    addressLabel === label
                      ? 'bg-primary text-white border-primary'
                      : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <Icon size={12} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="w-1/3 py-3 border border-border/80 text-gray-600 hover:bg-gray-50 font-headline font-bold text-xs uppercase tracking-widest rounded transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="w-2/3 py-3 bg-primary hover:bg-primary/90 text-white font-headline font-bold text-xs uppercase tracking-widest rounded shadow transition-all active:scale-[0.99] flex items-center justify-center gap-2"
            >
              <Check size={16} />
              <span>Confirm & Deliver Here</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default PinOnMapModal;
