import React, { useState, useEffect } from 'react';
import { MapPin, Loader } from 'lucide-react';

export default function LocationScreen({ onComplete, onSkip }) {
  const [detectedLocation, setDetectedLocation] = useState(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(true);
  const [coordinates, setCoordinates] = useState(null);
  const [locationError, setLocationError] = useState(false);

  // Auto-detect location on mount
  useEffect(() => {
    detectUserLocation();
  }, []);

  const detectUserLocation = () => {
    setIsLoadingLocation(true);
    setLocationError(false);

    if (!navigator.geolocation) {
      setLocationError(true);
      setIsLoadingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        };
        setCoordinates(coords);

        // Try to get city name from coordinates using reverse geocoding
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.lat}&lon=${coords.lng}`
          );
          const data = await response.json();
          
          const city = data.address.city || data.address.town || data.address.village || 'Your location';
          const country = data.address.country || '';
          setDetectedLocation(`${city}${country ? ', ' + country : ''}`);
        } catch (error) {
          // If reverse geocoding fails, just show coordinates
          setDetectedLocation(`${coords.lat.toFixed(2)}, ${coords.lng.toFixed(2)}`);
        }
        
        setIsLoadingLocation(false);
      },
      (error) => {
        console.error('Location error:', error);
        setLocationError(true);
        setIsLoadingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );
  };

  const handleKeepLocation = () => {
    if (onComplete) {
      onComplete(coordinates);
    }
  };

  const handleChangeLocation = () => {
    const newLocation = prompt('Enter your location (City, Country):');
    if (newLocation && newLocation.trim()) {
      // For manual entry, we'll just use a default coordinate (Madrid)
      // You can enhance this with geocoding later
      const manualCoords = { lat: 40.4168, lng: -3.7038 };
      setDetectedLocation(newLocation.trim());
      setCoordinates(manualCoords);
    }
  };

  const handleRetry = () => {
    detectUserLocation();
  };

  return (
    <div 
      className="min-h-screen flex flex-col items-center justify-center p-6" 
      style={{
        background: 'linear-gradient(135deg, #E8F5F3 0%, #F3E8F5 100%)'
      }}
    >
      {/* Skip button (top right) */}
      {onSkip && (
        <button
          onClick={onSkip}
          className="absolute top-6 right-6 text-gray-600 hover:text-gray-800 text-sm underline"
        >
          Skip
        </button>
      )}

      <div className="max-w-md w-full">
        {/* Icon */}
        <div className="flex justify-center mb-8">
          <div className="bg-white bg-opacity-70 p-6 rounded-full shadow-lg">
            {isLoadingLocation ? (
              <Loader className="w-16 h-16 text-teal-400 animate-spin" strokeWidth={1.5} />
            ) : (
              <MapPin className="w-16 h-16 text-teal-400" strokeWidth={1.5} />
            )}
          </div>
        </div>

        {/* Title */}
        <h2 className="text-3xl font-semibold text-center text-gray-800 mb-3">
          Your Location
        </h2>

        {/* Status Message */}
        <div className="text-center mb-8">
          {isLoadingLocation && (
            <p className="text-gray-600">
              Detecting your location...
            </p>
          )}
          
          {!isLoadingLocation && !locationError && detectedLocation && (
            <div>
              <p className="text-gray-600 mb-2">We detected you're in:</p>
              <p className="text-2xl font-semibold text-gray-800">
                {detectedLocation}
              </p>
            </div>
          )}
          
          {locationError && (
            <div>
              <p className="text-red-500 mb-2">
                Couldn't detect your location
              </p>
              <p className="text-sm text-gray-600">
                Please enable location services or enter manually
              </p>
            </div>
          )}
        </div>

        {/* Buttons */}
        {!isLoadingLocation && (
          <div className="space-y-3">
            {!locationError && detectedLocation && (
              <button
                onClick={handleKeepLocation}
                className="w-full bg-gradient-to-r from-teal-400 to-teal-500 text-white py-4 rounded-full font-semibold shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95"
              >
                Keep this location
              </button>
            )}
            
            <button
              onClick={handleChangeLocation}
              className="w-full bg-white bg-opacity-70 text-gray-800 py-4 rounded-full font-semibold shadow-md hover:shadow-lg transition-all hover:scale-105 active:scale-95"
            >
              {locationError ? 'Enter location manually' : 'Change location'}
            </button>

            {locationError && (
              <button
                onClick={handleRetry}
                className="w-full bg-white bg-opacity-50 text-gray-700 py-3 rounded-full font-medium shadow-sm hover:shadow-md transition-all"
              >
                Try detecting again
              </button>
            )}
          </div>
        )}

        {/* Info text */}
        <p className="text-center text-sm text-gray-500 mt-6">
          We use your location to provide local mental health resources
        </p>
      </div>
    </div>
  );
}