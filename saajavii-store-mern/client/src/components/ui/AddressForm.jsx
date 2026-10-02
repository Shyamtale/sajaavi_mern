import React, { useState, useEffect, useRef } from 'react';
import { Navigation, AlertCircle, CheckCircle2, MapPin } from 'lucide-react';

const AddressForm = ({ value = '', onChange, compact = false }) => {
  const [flatBuilding, setFlatBuilding] = useState('');
  const [streetLandmark, setStreetLandmark] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [rawText, setRawText] = useState(value);
  const [isRawMode, setIsRawMode] = useState(false);
  
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [locationSuccess, setLocationSuccess] = useState('');
  const isInitialized = useRef(false);

  // Sync external value when provided
  useEffect(() => {
    if (value && typeof value === 'string' && value !== rawText) {
      setRawText(value);
      const parts = value.split(',').map(s => s.trim());
      if (parts.length >= 3) {
        setFlatBuilding(parts[0] || '');
        setStreetLandmark(parts[1] || '');
        const remaining = parts.slice(2).join(', ');
        const pinMatch = remaining.match(/\b\d{6}\b/);
        if (pinMatch) {
          setPincode(pinMatch[0]);
          const withoutPin = remaining.replace(/\b\d{6}\b/, '').replace(/-\s*$/, '').trim();
          const remParts = withoutPin.split(',').map(s => s.trim());
          setCity(remParts[0] || '');
          setStateName(remParts[1] || '');
        } else {
          setCity(parts[2] || '');
          setStateName(parts[3] || '');
        }
      } else {
        setFlatBuilding(value);
      }
    }
  }, [value]);

  // Handle updates back to parent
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

    const fullAddress = formattedParts.join(', ');
    setRawText(fullAddress);
    if (onChange) {
      onChange(fullAddress, {
        flatBuilding,
        streetLandmark,
        city,
        stateName,
        pincode
      });
    }
  }, [flatBuilding, streetLandmark, city, stateName, pincode, isRawMode, rawText]);

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    setLocationError('');
    setLocationSuccess('');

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
            const detectedPin = addr.postcode || '';

            setIsRawMode(false);
            setFlatBuilding(detectedFlat);
            setStreetLandmark(detectedRoad || data.display_name.split(',')[0] || '');
            setCity(detectedCity);
            setStateName(detectedState);
            setPincode(detectedPin);

            setLocationSuccess(
              detectedFlat 
                ? 'Location detected!' 
                : 'Area detected! Please enter your House/Flat No. below.'
            );
            setTimeout(() => setLocationSuccess(''), 5000);
          } else {
            setLocationError('Could not resolve street address from coordinates.');
          }
        } catch (error) {
          console.error(error);
          setLocationError('Unable to connect to location services.');
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        setIsLocating(false);
        let msg = 'Could not access location.';
        if (error.code === 1) msg = 'Location permission denied in browser.';
        else if (error.code === 2) msg = 'Location unavailable. Try typing manually.';
        else if (error.code === 3) msg = 'Location request timed out.';
        setLocationError(msg);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  return (
    <div className="space-y-3 text-left w-full">
      {/* Live Location Trigger & Mode Toggle */}
      <div className="flex items-center justify-between border-b border-border/40 pb-2">
        <span className="font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 flex items-center gap-1.5">
          <MapPin size={12} className="text-primary" /> Delivery Address
        </span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsRawMode(!isRawMode)}
            className="text-[9px] font-headline font-bold uppercase tracking-widest text-gray-400 hover:text-primary transition-colors underline"
          >
            {isRawMode ? 'Use Form' : 'Paste Raw Text'}
          </button>
          <button
            type="button"
            onClick={handleGetLocation}
            disabled={isLocating}
            className="flex items-center gap-1 text-[10px] font-headline font-bold uppercase tracking-widest text-primary hover:text-gray-600 transition-colors disabled:opacity-50"
          >
            <Navigation size={11} className={isLocating ? "animate-spin" : "text-primary"} />
            {isLocating ? 'Detecting...' : 'Detect GPS'}
          </button>
        </div>
      </div>

      {locationError && (
        <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-[10px] font-headline tracking-widest uppercase flex items-center gap-2 rounded-sm">
          <AlertCircle size={14} className="shrink-0" />
          <span>{locationError}</span>
        </div>
      )}

      {locationSuccess && (
        <div className="p-2.5 bg-green-50 border border-green-200 text-green-700 text-[10px] font-headline tracking-widest uppercase flex items-center gap-2 rounded-sm">
          <CheckCircle2 size={14} className="shrink-0" />
          <span>{locationSuccess}</span>
        </div>
      )}

      {isRawMode ? (
        <div>
          <textarea
            rows={3}
            value={rawText}
            onChange={(e) => {
              setRawText(e.target.value);
              if (onChange) onChange(e.target.value);
            }}
            placeholder="Type or paste your complete delivery address here..."
            className="w-full border border-border/80 p-3 text-xs focus:outline-none focus:border-primary rounded-sm resize-none"
          />
        </div>
      ) : (
        /* Structured Fields */
        <div className="space-y-2.5">
          <div>
            <label className="block text-[9px] font-headline font-bold uppercase tracking-widest text-gray-500 mb-1">
              Flat / House No. / Building Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={flatBuilding}
              onChange={(e) => setFlatBuilding(e.target.value)}
              placeholder="e.g. Flat 402, Sunshine Apartments"
              className="w-full border border-border/80 px-3 py-2 text-xs focus:outline-none focus:border-primary rounded-sm transition-colors"
            />
          </div>

          <div>
            <label className="block text-[9px] font-headline font-bold uppercase tracking-widest text-gray-500 mb-1">
              Street Name / Area / Landmark
            </label>
            <input
              type="text"
              value={streetLandmark}
              onChange={(e) => setStreetLandmark(e.target.value)}
              placeholder="e.g. M.G. Road, Near City Mall"
              className="w-full border border-border/80 px-3 py-2 text-xs focus:outline-none focus:border-primary rounded-sm transition-colors"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[9px] font-headline font-bold uppercase tracking-widest text-gray-500 mb-1">
                City / Town <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Mumbai"
                className="w-full border border-border/80 px-3 py-2 text-xs focus:outline-none focus:border-primary rounded-sm transition-colors"
              />
            </div>
            <div>
              <label className="block text-[9px] font-headline font-bold uppercase tracking-widest text-gray-500 mb-1">
                Pincode <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={10}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="e.g. 400050"
                className="w-full border border-border/80 px-3 py-2 text-xs focus:outline-none focus:border-primary rounded-sm transition-colors font-mono"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddressForm;
