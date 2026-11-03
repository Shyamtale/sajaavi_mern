/**
 * Helper to manage saved customer addresses locally and synced with backend user profile.
 */

const STORAGE_KEY = 'saajaviii_saved_addresses';

export const getSavedAddresses = (user) => {
  const local = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  
  if (user && Array.isArray(user.savedAddresses) && user.savedAddresses.length > 0) {
    // Merge user addresses with local ones by unique formatted string
    const map = new Map();
    user.savedAddresses.forEach(a => map.set(a.address || a.formattedAddress, a));
    local.forEach(a => {
      const key = a.address || a.formattedAddress;
      if (!map.has(key)) map.set(key, a);
    });
    return Array.from(map.values());
  }

  // If user has a single default address in profile, convert to Home address if not already present
  if (user && user.address && local.length === 0) {
    return [{
      id: 'default-home',
      label: 'Home',
      address: user.address,
      isDefault: true
    }];
  }

  return local;
};

export const saveAddressToStorage = async (newAddr, user) => {
  const current = getSavedAddresses(user);
  const formatted = newAddr.address || newAddr.fullAddress;
  if (!formatted) return current;

  const addrObj = {
    id: `addr_${Date.now()}`,
    label: newAddr.label || 'Home',
    address: formatted,
    flatBuilding: newAddr.flatBuilding || '',
    streetLandmark: newAddr.streetLandmark || '',
    city: newAddr.city || '',
    stateName: newAddr.stateName || '',
    pincode: newAddr.pincode || '',
    lat: newAddr.lat || null,
    lng: newAddr.lng || null,
    isDefault: current.length === 0,
    savedAt: new Date().toISOString()
  };

  // Avoid duplicates
  const filtered = current.filter(a => (a.address || a.fullAddress) !== formatted);
  const updated = [addrObj, ...filtered];

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

  // Sync to user profile if logged in
  if (user) {
    try {
      await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: formatted,
          savedAddresses: updated
        }),
        credentials: 'include'
      });
    } catch (e) {
      console.warn('Failed to sync address to backend profile:', e);
    }
  }

  return updated;
};

export const removeAddressFromStorage = (id, user) => {
  const current = getSavedAddresses(user);
  const updated = current.filter(a => a.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
};
