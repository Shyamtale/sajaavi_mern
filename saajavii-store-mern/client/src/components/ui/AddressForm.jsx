import React, { useState, useEffect, useRef } from 'react';
import { 
  MapPin, 
  CheckCircle2, 
  AlertCircle, 
  Navigation, 
  Loader2, 
  Home, 
  Briefcase, 
  Sparkles,
  ShieldCheck 
} from 'lucide-react';

const AddressForm = ({ value = '', onChange, compact = false }) => {
  const [pincode, setPincode] = useState('');
  const [flatBuilding, setFlatBuilding] = useState('');
  const [streetLandmark, setStreetLandmark] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [addressType, setAddressType] = useState('Home'); // 'Home' | 'Work'
  const [localities, setLocalities] = useState([]);
  const [selectedLocality, setSelectedLocality] = useState('');

  const [rawText, setRawText] = useState(value);
  const [isRawMode, setIsRawMode] = useState(false);
  
  const [isPinChecking, setIsPinChecking] = useState(false);
  const [pinStatus, setPinStatus] = useState({ type: '', message: '' }); // 'success' | 'error' | ''
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

  const isInitialized = useRef(false);
  const lastFetchedPin = useRef('');

  // 1. Instant 6-Digit Pincode Auto-Fill (Flipkart & Amazon India Standard)
  const lookupPincode = async (cleanPin) => {
    if (cleanPin.length !== 6) {
      setPinStatus({ type: '', message: '' });
      setLocalities([]);
      setSelectedLocality('');
      return;
    }

    if (lastFetchedPin.current === cleanPin) {
      return; // Avoid duplicate fetches for same 6 digits
    }

    lastFetchedPin.current = cleanPin;
    setIsPinChecking(true);
    setPinStatus({ type: 'loading', message: 'Checking India Post postal database...' });

    try {
      const res = await fetch(`https://api.postalpincode.in/pincode/${cleanPin}`);
      const data = await res.json();

      if (data?.[0]?.Status === 'Success' && Array.isArray(data[0].PostOffice) && data[0].PostOffice.length > 0) {
        const postOffices = data[0].PostOffice;
        const firstPO = postOffices[0];

        const detectedCity = firstPO.District || firstPO.Division || firstPO.Block || '';
        const detectedState = firstPO.State || '';

        if (detectedCity) setCity(detectedCity);
        if (detectedState) setStateName(detectedState);

        // Extract unique locality / post office names
        const uniqueLocalities = Array.from(
          new Set(
            postOffices
              .map(po => po.Name)
              .filter(Boolean)
          )
        );
        setLocalities(uniqueLocalities);

        setPinStatus({
          type: 'success',
          message: `Delivery available for ${detectedCity}, ${detectedState}`
        });
      } else {
        setLocalities([]);
        setPinStatus({
          type: 'error',
          message: 'Pincode not found in postal registry. Please verify or enter City & State manually below.'
        });
      }
    } catch (err) {
      console.warn('Pincode lookup error:', err);
      setPinStatus({
        type: 'error',
        message: 'Could not connect to postal registry. You can enter City & State manually below.'
      });
    } finally {
      setIsPinChecking(false);
    }
  };

  const handlePincodeChange = (val) => {
    // Only allow numeric digits up to 6 characters
    const clean = val.replace(/\D/g, '').slice(0, 6);
    setPincode(clean);

    if (clean.length === 6) {
      lookupPincode(clean);
    } else {
      lastFetchedPin.current = '';
      setPinStatus({ type: '', message: '' });
      setLocalities([]);
      setSelectedLocality('');
    }
  };

  // Handle locality chip / dropdown selection
  const handleSelectLocality = (locName) => {
    setSelectedLocality(locName);
    if (!streetLandmark.trim()) {
      setStreetLandmark(locName);
    } else if (!streetLandmark.toLowerCase().includes(locName.toLowerCase())) {
      setStreetLandmark(`${streetLandmark}, ${locName}`);
    }
  };

  // 2. IP Fallback Helper
  const fetchIpLocation = async () => {
    try {
      const res = await fetch('https://ipwho.is/');
      const data = await res.json();
      if (data && data.success) {
        if (data.city) setCity(data.city);
        if (data.region) setStateName(data.region);
        if (data.postal) {
          const cleanPostal = data.postal.replace(/\D/g, '').slice(0, 6);
          setPincode(cleanPostal);
          if (cleanPostal.length === 6) {
            lookupPincode(cleanPostal);
          }
        }
        setIsRawMode(false);
        setPinStatus({
          type: 'success',
          message: `Network location detected: ${data.city}, ${data.region}`
        });
        return true;
      }
    } catch (e) {
      console.warn('IP fallback error:', e);
    }
    return false;
  };

  // 3. Optional GPS Quick-Detect Helper
  const handleGetLocation = () => {
    setIsLocating(true);
    setLocationError('');

    if (!navigator.geolocation) {
      fetchIpLocation().then((ok) => {
        setIsLocating(false);
        if (!ok) setLocationError('Location services not supported on this device.');
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`
          );
          const data = await response.json();

          if (data && data.address) {
            const addr = data.address;
            const detectedFlat = addr.house_number || addr.building || addr.amenity || '';
            const detectedRoad = [addr.road, addr.suburb || addr.neighbourhood || addr.residential]
              .filter(Boolean)
              .join(', ');
            const detectedCity = addr.city || addr.town || addr.village || addr.county || addr.state_district || '';
            const detectedState = addr.state || '';
            const detectedPin = (addr.postcode || '').replace(/\D/g, '').slice(0, 6);

            setIsRawMode(false);
            if (detectedFlat) setFlatBuilding(detectedFlat);
            if (detectedRoad) setStreetLandmark(detectedRoad);
            if (detectedCity) setCity(detectedCity);
            if (detectedState) setStateName(detectedState);

            if (detectedPin && detectedPin.length === 6) {
              setPincode(detectedPin);
              lookupPincode(detectedPin);
            } else {
              setPinStatus({
                type: 'success',
                message: `Location detected: ${detectedCity}, ${detectedState}`
              });
            }
          } else {
            await fetchIpLocation();
          }
        } catch (error) {
          console.warn('GPS lookup error, falling back to IP:', error);
          await fetchIpLocation();
        } finally {
          setIsLocating(false);
        }
      },
      async (error) => {
        console.warn('Browser GPS permission/error, falling back to IP:', error);
        const ok = await fetchIpLocation();
        setIsLocating(false);
        if (!ok) {
          if (error.code === 1) {
            setLocationError('Location permission denied. Enter your 6-digit Pincode below.');
          } else {
            setLocationError('Unable to detect location. Enter your 6-digit Pincode below.');
          }
        }
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 }
    );
  };

  // Sync external incoming value
  useEffect(() => {
    if (value && typeof value === 'string' && value !== rawText) {
      setRawText(value);
      
      // Check for address type tag: e.g. (Home) or (Work)
      let cleanVal = value;
      if (cleanVal.includes('(Home)')) {
        setAddressType('Home');
        cleanVal = cleanVal.replace(/\(Home\)/g, '').trim();
      } else if (cleanVal.includes('(Work)')) {
        setAddressType('Work');
        cleanVal = cleanVal.replace(/\(Work\)/g, '').trim();
      }

      // Check for 6-digit pincode
      const pinMatch = cleanVal.match(/\b\d{6}\b/);
      if (pinMatch) {
        const foundPin = pinMatch[0];
        setPincode(foundPin);
        lookupPincode(foundPin);

        // Remove the pincode and trailing dashes
        cleanVal = cleanVal.replace(/\b\d{6}\b/, '').replace(/-\s*$/, '').trim();
      }

      const parts = cleanVal.split(',').map(s => s.trim()).filter(Boolean);
      if (parts.length >= 3) {
        setFlatBuilding(parts[0] || '');
        setStreetLandmark(parts[1] || '');
        setCity(parts[2] || '');
        setStateName(parts[3] || '');
      } else if (parts.length === 2) {
        setFlatBuilding(parts[0] || '');
        setStreetLandmark(parts[1] || '');
      } else if (parts.length === 1) {
        setFlatBuilding(parts[0] || '');
      }
    }
  }, [value]);

  // Propagate formatted updates back to parent
  useEffect(() => {
    if (!isInitialized.current) {
      isInitialized.current = true;
      return;
    }

    if (isRawMode) {
      if (onChange) onChange(rawText);
      return;
    }

    const formattedParts = [];
    if (flatBuilding.trim()) formattedParts.push(flatBuilding.trim());
    if (streetLandmark.trim()) formattedParts.push(streetLandmark.trim());
    if (city.trim()) formattedParts.push(city.trim());

    let statePin = stateName.trim();
    if (pincode.trim()) {
      statePin = statePin ? `${statePin} - ${pincode.trim()}` : pincode.trim();
    }
    if (statePin) formattedParts.push(statePin);

    let fullAddress = formattedParts.join(', ');
    if (addressType && fullAddress) {
      fullAddress = `${fullAddress} (${addressType})`;
    }

    setRawText(fullAddress);

    if (onChange) {
      onChange(fullAddress, {
        pincode: pincode.trim(),
        flatBuilding: flatBuilding.trim(),
        streetLandmark: streetLandmark.trim(),
        city: city.trim(),
        stateName: stateName.trim(),
        addressType
      });
    }
  }, [pincode, flatBuilding, streetLandmark, city, stateName, addressType, isRawMode, rawText]);

  return (
    <div className="space-y-4 text-left w-full">
      {/* Top Header & Fast Actions */}
      <div className="flex items-center justify-between border-b border-border/40 pb-2">
        <span className="font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 flex items-center gap-1.5">
          <MapPin size={13} className="text-primary" /> Delivery Address
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsRawMode(!isRawMode)}
            className="text-[9px] font-headline font-bold uppercase tracking-widest text-gray-400 hover:text-primary transition-colors underline"
          >
            {isRawMode ? 'Use Standard Form' : 'Paste Raw Address'}
          </button>

          <button
            type="button"
            onClick={handleGetLocation}
            disabled={isLocating}
            className="flex items-center gap-1.5 text-[10px] font-headline font-bold uppercase tracking-wider text-emerald-700 hover:text-emerald-800 transition-colors disabled:opacity-50"
            title="Auto-detect address via GPS / IP"
          >
            <Navigation size={12} className={isLocating ? "animate-spin text-primary" : "text-emerald-600"} />
            {isLocating ? 'Detecting...' : 'Auto-Detect'}
          </button>
        </div>
      </div>

      {locationError && (
        <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-[10px] font-headline tracking-widest uppercase flex items-center gap-2 rounded-sm">
          <AlertCircle size={14} className="shrink-0" />
          <span>{locationError}</span>
        </div>
      )}

      {isRawMode ? (
        <div>
          <label className="block text-[9px] font-headline font-bold uppercase tracking-widest text-gray-500 mb-1">
            Complete Delivery Address
          </label>
          <textarea
            rows={3}
            value={rawText}
            onChange={(e) => {
              setRawText(e.target.value);
              if (onChange) onChange(e.target.value);
            }}
            placeholder="Paste your complete delivery address here (House no, street, locality, city, state, pincode)..."
            className="w-full border border-border/80 p-3 text-xs focus:outline-none focus:border-primary rounded-sm resize-none font-sans"
          />
        </div>
      ) : (
        /* Standard Flipkart & Amazon India Address Layout */
        <div className="space-y-3.5">
          {/* STEP 1: 6-Digit Pincode (Primary Trigger) */}
          <div className="bg-amber-50/40 p-3 rounded border border-amber-200/60 space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-[10px] font-headline font-bold uppercase tracking-widest text-gray-800 flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-emerald-600" />
                6-Digit Pincode <span className="text-red-500">*</span>
              </label>
              <span className="text-[9px] text-gray-500 font-headline uppercase tracking-wider">
                Flipkart & Amazon Standard
              </span>
            </div>

            <div className="relative">
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={6}
                required
                value={pincode}
                onChange={(e) => handlePincodeChange(e.target.value)}
                placeholder="Enter 6-digit Pincode (e.g. 400050 or 416001)"
                className="w-full border border-border/80 px-3.5 py-2.5 text-sm font-mono tracking-widest focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/20 rounded-sm bg-white"
              />
              {isPinChecking && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1.5 text-xs text-primary font-headline uppercase font-bold">
                  <Loader2 size={14} className="animate-spin" />
                  <span className="text-[10px]">Verifying...</span>
                </div>
              )}
              {!isPinChecking && pinStatus.type === 'success' && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-emerald-600">
                  <CheckCircle2 size={16} />
                </div>
              )}
            </div>

            {/* Pincode Verification Feedback */}
            {pinStatus.message && (
              <div 
                className={`text-[10px] font-headline tracking-wider uppercase px-2.5 py-1.5 rounded-sm flex items-center gap-1.5 ${
                  pinStatus.type === 'success' 
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                    : pinStatus.type === 'error'
                    ? 'bg-red-50 text-red-700 border border-red-200'
                    : 'bg-blue-50 text-blue-700 border border-blue-200'
                }`}
              >
                {pinStatus.type === 'success' && <CheckCircle2 size={13} className="shrink-0 text-emerald-600" />}
                {pinStatus.type === 'error' && <AlertCircle size={13} className="shrink-0 text-red-600" />}
                {pinStatus.type === 'loading' && <Loader2 size={13} className="shrink-0 animate-spin text-blue-600" />}
                <span className="truncate">{pinStatus.message}</span>
              </div>
            )}

            {/* Locality Selector / Chips (if multiple post offices under this pincode) */}
            {localities.length > 0 && (
              <div className="pt-1">
                <div className="flex items-center justify-between text-[9px] font-headline uppercase tracking-widest text-gray-500 mb-1.5">
                  <span className="flex items-center gap-1">
                    <Sparkles size={11} className="text-amber-500" /> Select Locality / Post Office:
                  </span>
                  <span className="text-[9px] text-gray-400">Tap to auto-fill</span>
                </div>
                <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1 bg-white/70 rounded border border-border/40">
                  {localities.slice(0, 10).map((loc) => {
                    const isSelected = selectedLocality === loc;
                    return (
                      <button
                        key={loc}
                        type="button"
                        onClick={() => handleSelectLocality(loc)}
                        className={`text-[10px] px-2 py-1 rounded-sm border transition-all text-left ${
                          isSelected
                            ? 'bg-primary text-white border-primary shadow-xs font-semibold'
                            : 'bg-white hover:bg-gray-100 border-gray-200 text-gray-700'
                        }`}
                      >
                        {loc}
                      </button>
                    );
                  })}
                  {localities.length > 10 && (
                    <span className="text-[9px] text-gray-400 self-center px-1">
                      +{localities.length - 10} more
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* STEP 2: Auto-filled City & State (Instant, editable) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[9px] font-headline font-bold uppercase tracking-widest text-gray-600">
                  City / District <span className="text-red-500">*</span>
                </label>
                {city && pinStatus.type === 'success' && (
                  <span className="text-[8px] font-headline uppercase font-bold text-emerald-600 flex items-center gap-0.5">
                    <CheckCircle2 size={10} /> Auto-filled
                  </span>
                )}
              </div>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Mumbai or Kolhapur"
                className="w-full border border-border/80 px-3 py-2 text-xs focus:outline-none focus:border-primary rounded-sm transition-colors bg-gray-50/50 focus:bg-white"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-[9px] font-headline font-bold uppercase tracking-widest text-gray-600">
                  State <span className="text-red-500">*</span>
                </label>
                {stateName && pinStatus.type === 'success' && (
                  <span className="text-[8px] font-headline uppercase font-bold text-emerald-600 flex items-center gap-0.5">
                    <CheckCircle2 size={10} /> Auto-filled
                  </span>
                )}
              </div>
              <input
                type="text"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="e.g. Maharashtra"
                className="w-full border border-border/80 px-3 py-2 text-xs focus:outline-none focus:border-primary rounded-sm transition-colors bg-gray-50/50 focus:bg-white"
              />
            </div>
          </div>

          {/* STEP 3: Flat / House No. / Building Name */}
          <div>
            <label className="block text-[9px] font-headline font-bold uppercase tracking-widest text-gray-600 mb-1">
              Flat, House No., Building Name, Apartment <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={flatBuilding}
              onChange={(e) => setFlatBuilding(e.target.value)}
              placeholder="e.g. Flat 402, Sunshine Apartments, Tower B"
              className="w-full border border-border/80 px-3 py-2 text-xs focus:outline-none focus:border-primary rounded-sm transition-colors"
            />
          </div>

          {/* STEP 4: Area, Street, Sector, Landmark */}
          <div>
            <label className="block text-[9px] font-headline font-bold uppercase tracking-widest text-gray-600 mb-1">
              Area, Street, Sector, Landmark <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={streetLandmark}
              onChange={(e) => setStreetLandmark(e.target.value)}
              placeholder="e.g. Near City Mall, M.G. Road"
              className="w-full border border-border/80 px-3 py-2 text-xs focus:outline-none focus:border-primary rounded-sm transition-colors"
            />
          </div>

          {/* STEP 5: Address Type (Home vs Work - Flipkart/Amazon style) */}
          <div>
            <label className="block text-[9px] font-headline font-bold uppercase tracking-widest text-gray-500 mb-1.5">
              Address Type
            </label>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setAddressType('Home')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 border rounded-sm text-xs font-headline uppercase tracking-wider transition-all ${
                  addressType === 'Home'
                    ? 'border-primary bg-primary/5 text-primary font-bold shadow-xs'
                    : 'border-border/70 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Home size={14} className={addressType === 'Home' ? 'text-primary' : 'text-gray-400'} />
                <span>Home (All Day Delivery)</span>
              </button>

              <button
                type="button"
                onClick={() => setAddressType('Work')}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 border rounded-sm text-xs font-headline uppercase tracking-wider transition-all ${
                  addressType === 'Work'
                    ? 'border-primary bg-primary/5 text-primary font-bold shadow-xs'
                    : 'border-border/70 text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Briefcase size={14} className={addressType === 'Work' ? 'text-primary' : 'text-gray-400'} />
                <span>Work (10 AM - 6 PM)</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddressForm;
