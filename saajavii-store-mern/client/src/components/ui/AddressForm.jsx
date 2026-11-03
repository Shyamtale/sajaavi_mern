import React, { useState, useEffect, useRef } from 'react';
import { 
  MapPin, 
  Map, 
  PenLine, 
  Home, 
  Briefcase, 
  Building2, 
  CheckCircle2, 
  AlertCircle, 
  Plus, 
  Trash2,
  Navigation
} from 'lucide-react';
import PinOnMapModal from './PinOnMapModal';
import { useAuth } from '../../context/AuthContext';
import { getSavedAddresses, saveAddressToStorage, removeAddressFromStorage } from '../../utils/savedAddresses';

const AddressForm = ({ value = '', onChange }) => {
  const { user } = useAuth();

  // Mode: 'map' (modal trigger) or 'manual'
  const [entryMode, setEntryMode] = useState('manual');
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);

  // Structured fields for Manual Entry
  const [flatBuilding, setFlatBuilding] = useState('');
  const [streetLandmark, setStreetLandmark] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [label, setLabel] = useState('Home');

  // Saved addresses list & active selection
  const [savedList, setSavedList] = useState([]);
  const [selectedSavedId, setSelectedSavedId] = useState(null);

  // Status feedback
  const [isPinChecking, setIsPinChecking] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ text: '', type: '' });

  const isInitialMount = useRef(true);

  // Load saved addresses on mount and when user profile updates
  useEffect(() => {
    const addresses = getSavedAddresses(user);
    setSavedList(addresses);

    // If incoming value matches any saved address, highlight it
    if (value && addresses.length > 0) {
      const match = addresses.find(a => (a.address || a.formattedAddress) === value);
      if (match) {
        setSelectedSavedId(match.id);
        populateFields(match);
      }
    } else if (addresses.length > 0 && !value) {
      // Default to the first saved address (e.g. Home)
      const def = addresses.find(a => a.isDefault) || addresses[0];
      setSelectedSavedId(def.id);
      populateFields(def);
      notifyParent(def.address);
    }
  }, [user]);

  // Sync external value when provided
  useEffect(() => {
    if (value && typeof value === 'string' && isInitialMount.current) {
      parseAndPopulate(value);
      isInitialMount.current = false;
    }
  }, [value]);

  const populateFields = (addr) => {
    if (addr.flatBuilding) setFlatBuilding(addr.flatBuilding);
    if (addr.streetLandmark) setStreetLandmark(addr.streetLandmark);
    if (addr.city) setCity(addr.city);
    if (addr.stateName) setStateName(addr.stateName);
    if (addr.pincode) setPincode(addr.pincode);
    if (addr.label) setLabel(addr.label);
  };

  const parseAndPopulate = (val) => {
    const parts = val.split(',').map(s => s.trim());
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
      setFlatBuilding(val);
    }
  };

  const notifyParent = (fullAddress, extra = {}) => {
    if (onChange) {
      onChange(fullAddress, {
        flatBuilding,
        streetLandmark,
        city,
        stateName,
        pincode,
        label,
        ...extra
      });
    }
  };

  // Switch to a saved address card with 1-click
  const handleSelectSaved = (savedAddr) => {
    setSelectedSavedId(savedAddr.id);
    populateFields(savedAddr);
    notifyParent(savedAddr.address || savedAddr.formattedAddress, savedAddr);
    setStatusMessage({
      type: 'success',
      text: `Switched delivery address to ${savedAddr.label} (${savedAddr.city || 'saved location'})`
    });
    setTimeout(() => setStatusMessage({ text: '', type: '' }), 3500);
  };

  // Remove saved address
  const handleDeleteSaved = (e, id) => {
    e.stopPropagation();
    const updated = removeAddressFromStorage(id, user);
    setSavedList(updated);
    if (selectedSavedId === id) {
      setSelectedSavedId(null);
    }
  };

  // Handle location returned from PinOnMapModal
  const handleMapLocationSelected = async (locData) => {
    setSelectedSavedId(null);
    setFlatBuilding(locData.flatBuilding || '');
    setStreetLandmark(locData.streetLandmark || '');
    setCity(locData.city || '');
    setStateName(locData.stateName || '');
    setPincode(locData.pincode || '');
    setLabel(locData.label || 'Home');

    // Notify parent immediately
    notifyParent(locData.address, locData);

    // Save to stored addresses
    const updated = await saveAddressToStorage(locData, user);
    setSavedList(updated);

    setStatusMessage({
      type: 'success',
      text: `Precise map location confirmed & saved to ${locData.label}!`
    });
    setTimeout(() => setStatusMessage({ text: '', type: '' }), 4000);
  };

  // Instant Pincode Auto-Detection for Indian addresses
  const handlePincodeChange = async (val) => {
    setPincode(val);
    setSelectedSavedId(null);
    const clean = val.replace(/\D/g, '');
    if (clean.length === 6) {
      setIsPinChecking(true);
      try {
        const res = await fetch(`https://api.postalpincode.in/pincode/${clean}`);
        const data = await res.json();
        if (data?.[0]?.Status === 'Success' && data[0].PostOffice?.[0]) {
          const po = data[0].PostOffice[0];
          const detectedCity = po.District || po.Division || '';
          const detectedState = po.State || '';
          if (detectedCity) setCity(detectedCity);
          if (detectedState) setStateName(detectedState);
          setStatusMessage({
            type: 'success',
            text: `Pincode verified: ${detectedCity}, ${detectedState}`
          });
          setTimeout(() => setStatusMessage({ text: '', type: '' }), 3500);
        }
      } catch (err) {
        console.error('Pincode lookup error:', err);
      } finally {
        setIsPinChecking(false);
      }
    }
  };

  // Manual field updates trigger notification to parent
  const handleManualFieldChange = (setter, val) => {
    setter(val);
    setSelectedSavedId(null);
  };

  // Recompute full address when manual fields change
  useEffect(() => {
    if (isInitialMount.current) return;
    
    // Construct address
    const parts = [];
    if (flatBuilding.trim()) parts.push(flatBuilding.trim());
    if (streetLandmark.trim()) parts.push(streetLandmark.trim());
    if (city.trim()) parts.push(city.trim());

    let statePin = stateName.trim();
    if (pincode.trim()) {
      statePin = statePin ? `${statePin} - ${pincode.trim()}` : pincode.trim();
    }
    if (statePin) parts.push(statePin);

    const full = parts.join(', ');
    if (full) {
      notifyParent(full);
    }
  }, [flatBuilding, streetLandmark, city, stateName, pincode, label]);

  // Save manual address to saved list
  const handleSaveCurrentAddress = async () => {
    const parts = [];
    if (flatBuilding.trim()) parts.push(flatBuilding.trim());
    if (streetLandmark.trim()) parts.push(streetLandmark.trim());
    if (city.trim()) parts.push(city.trim());

    let statePin = stateName.trim();
    if (pincode.trim()) {
      statePin = statePin ? `${statePin} - ${pincode.trim()}` : pincode.trim();
    }
    if (statePin) parts.push(statePin);

    const full = parts.join(', ');
    if (!full) return;

    const newObj = {
      address: full,
      flatBuilding,
      streetLandmark,
      city,
      stateName,
      pincode,
      label,
    };

    const updated = await saveAddressToStorage(newObj, user);
    setSavedList(updated);
    setStatusMessage({
      type: 'success',
      text: `Address saved to ${label} addresses!`
    });
    setTimeout(() => setStatusMessage({ text: '', type: '' }), 3000);
  };

  const getLabelIcon = (lbl) => {
    if (lbl === 'Work') return Briefcase;
    if (lbl === 'Other') return Building2;
    return Home;
  };

  return (
    <div className="space-y-4 text-left w-full">
      {/* 1. SAVED ADDRESSES SWITCHER (Always available when addresses exist) */}
      {savedList.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-headline font-bold uppercase tracking-widest text-gray-500 flex items-center gap-1.5">
              <MapPin size={13} className="text-primary" />
              <span>Switch Saved Address</span>
            </label>
            <span className="text-[9px] text-gray-400 font-sans">
              Click to select
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {savedList.map((addr) => {
              const Icon = getLabelIcon(addr.label);
              const isSelected = selectedSavedId === addr.id;

              return (
                <div
                  key={addr.id}
                  onClick={() => handleSelectSaved(addr)}
                  className={`relative p-3 rounded-md border text-left cursor-pointer transition-all ${
                    isSelected
                      ? 'border-primary bg-primary/[0.03] ring-1 ring-primary shadow-sm'
                      : 'border-border/70 hover:border-gray-400 bg-white hover:bg-gray-50/50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-headline font-bold uppercase tracking-wider ${
                      isSelected ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'
                    }`}>
                      <Icon size={10} />
                      {addr.label || 'Home'}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => handleDeleteSaved(e, addr.id)}
                      className="text-gray-300 hover:text-red-500 transition-colors p-1"
                      title="Remove address"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>

                  <p className="text-xs text-gray-800 line-clamp-2 font-medium leading-relaxed">
                    {addr.address || addr.formattedAddress}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. STRICT DUAL-MODE CONTROLS: "LOCATE ON MAP" & "ENTER MANUALLY" */}
      <div className="pt-1">
        <label className="block text-[10px] font-headline font-bold uppercase tracking-widest text-gray-500 mb-2">
          {savedList.length > 0 ? 'Or Choose Address Method:' : 'Delivery Address Method:'}
        </label>

        <div className="grid grid-cols-2 gap-3">
          {/* Option A: Locate on Map (Swiggy / Blinkit Standard with Places Search & Pin) */}
          <button
            type="button"
            onClick={() => setIsMapModalOpen(true)}
            className="flex items-center justify-center gap-2 py-3 px-4 rounded-md border-2 border-primary bg-primary text-white font-headline text-xs font-bold uppercase tracking-wider shadow-sm hover:bg-primary/95 transition-all active:scale-[0.99] group"
          >
            <Map size={16} className="text-white group-hover:scale-110 transition-transform" />
            <span>Locate on Map</span>
          </button>

          {/* Option B: Enter Manually */}
          <button
            type="button"
            onClick={() => setEntryMode('manual')}
            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-md border font-headline text-xs font-bold uppercase tracking-wider transition-all active:scale-[0.99] ${
              entryMode === 'manual'
                ? 'border-gray-900 bg-gray-900 text-white'
                : 'border-border/80 text-gray-700 bg-white hover:bg-gray-50'
            }`}
          >
            <PenLine size={15} />
            <span>Enter Manually</span>
          </button>
        </div>
      </div>

      {/* Status Notifications */}
      {statusMessage.text && (
        <div className={`p-2.5 text-[11px] font-headline tracking-wider uppercase flex items-center gap-2 rounded border ${
          statusMessage.type === 'success'
            ? 'bg-green-50 text-green-700 border-green-200'
            : 'bg-red-50 text-red-700 border-red-200'
        }`}>
          {statusMessage.type === 'success' ? (
            <CheckCircle2 size={14} className="shrink-0" />
          ) : (
            <AlertCircle size={14} className="shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Option B: Structured Manual Input Fields */}
      {entryMode === 'manual' && (
        <div className="space-y-3 p-4 bg-gray-50/60 rounded-md border border-border/60">
          <div>
            <label className="block text-[9px] font-headline font-bold uppercase tracking-widest text-gray-500 mb-1">
              Flat / House No. / Building Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={flatBuilding}
              onChange={(e) => handleManualFieldChange(setFlatBuilding, e.target.value)}
              placeholder="e.g. Flat 402, Sunshine Heights"
              className="w-full bg-white border border-border/80 px-3 py-2.5 text-xs focus:outline-none focus:border-primary rounded transition-colors"
            />
          </div>

          <div>
            <label className="block text-[9px] font-headline font-bold uppercase tracking-widest text-gray-500 mb-1">
              Street / Area / Landmark
            </label>
            <input
              type="text"
              value={streetLandmark}
              onChange={(e) => handleManualFieldChange(setStreetLandmark, e.target.value)}
              placeholder="e.g. MG Road, Near Hiranandani Hospital"
              className="w-full bg-white border border-border/80 px-3 py-2.5 text-xs focus:outline-none focus:border-primary rounded transition-colors"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[9px] font-headline font-bold uppercase tracking-widest text-gray-500 mb-1">
                Pincode <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => handlePincodeChange(e.target.value)}
                  placeholder="e.g. 400076"
                  className="w-full bg-white border border-border/80 px-3 py-2.5 text-xs focus:outline-none focus:border-primary rounded transition-colors font-mono"
                />
                {isPinChecking && (
                  <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-emerald-600 font-headline uppercase font-bold animate-pulse">
                    Verifying...
                  </span>
                )}
              </div>
            </div>

            <div>
              <label className="block text-[9px] font-headline font-bold uppercase tracking-widest text-gray-500 mb-1">
                City / District <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => handleManualFieldChange(setCity, e.target.value)}
                placeholder="e.g. Mumbai"
                className="w-full bg-white border border-border/80 px-3 py-2.5 text-xs focus:outline-none focus:border-primary rounded transition-colors"
              />
            </div>

            <div>
              <label className="block text-[9px] font-headline font-bold uppercase tracking-widest text-gray-500 mb-1">
                State <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                value={stateName}
                onChange={(e) => handleManualFieldChange(setStateName, e.target.value)}
                placeholder="e.g. Maharashtra"
                className="w-full bg-white border border-border/80 px-3 py-2.5 text-xs focus:outline-none focus:border-primary rounded transition-colors"
              />
            </div>
          </div>

          {/* Save As & Save button */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-border/40">
            <div className="flex items-center gap-2">
              <span className="text-[9px] font-headline font-bold uppercase tracking-widest text-gray-400">
                Tag As:
              </span>
              {[
                { name: 'Home', icon: Home },
                { name: 'Work', icon: Briefcase },
                { name: 'Other', icon: Building2 },
              ].map(({ name, icon: Icon }) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setLabel(name)}
                  className={`flex items-center gap-1 px-2.5 py-1 rounded text-[9px] font-headline font-bold uppercase tracking-wider border transition-colors ${
                    label === name
                      ? 'bg-primary text-white border-primary'
                      : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <Icon size={10} />
                  <span>{name}</span>
                </button>
              ))}
            </div>

            {flatBuilding && pincode && city && (
              <button
                type="button"
                onClick={handleSaveCurrentAddress}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 hover:border-primary text-gray-700 hover:text-primary rounded text-[10px] font-headline font-bold uppercase tracking-wider shadow-2xs transition-colors"
              >
                <Plus size={12} />
                <span>Save to My Addresses</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Interactive Pin-on-Map Modal (Swiggy / Blinkit Standard) */}
      <PinOnMapModal
        isOpen={isMapModalOpen}
        onClose={() => setIsMapModalOpen(false)}
        onSelectLocation={handleMapLocationSelected}
        initialAddress={value}
      />
    </div>
  );
};

export default AddressForm;
