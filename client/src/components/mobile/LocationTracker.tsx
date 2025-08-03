import { useState, useEffect } from "react";
import { MapPin, Navigation, Clock, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
  address?: string;
}

interface CheckInData {
  clientId?: string;
  projectId?: string;
  location: LocationData;
  notes?: string;
  type: 'arrival' | 'departure' | 'site_visit';
}

interface LocationTrackerProps {
  clientId?: string;
  projectId?: string;
  onCheckIn?: (data: CheckInData) => void;
}

export function LocationTracker({ clientId, projectId, onCheckIn }: LocationTrackerProps) {
  const [currentLocation, setCurrentLocation] = useState<LocationData | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [address, setAddress] = useState<string>("");
  const [checkInType, setCheckInType] = useState<'arrival' | 'departure' | 'site_visit'>('arrival');
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Mutation for logging location-based communications
  const checkInMutation = useMutation({
    mutationFn: async (data: CheckInData) => {
      const communicationData = {
        type: 'note',
        subject: `${data.type === 'arrival' ? 'Arrived at' : data.type === 'departure' ? 'Departed from' : 'Site visit at'} ${address || 'location'}`,
        content: `Location check-in: ${data.type}\n${address ? `Address: ${address}\n` : ''}Coordinates: ${data.location.latitude.toFixed(6)}, ${data.location.longitude.toFixed(6)}\nAccuracy: ${data.location.accuracy}m\n${data.notes || ''}`,
        clientId: data.clientId,
        projectId: data.projectId,
        metadata: {
          location: data.location,
          checkInType: data.type,
        }
      };
      
      return await apiRequest("/api/communications", "POST", communicationData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/communications"] });
      toast({
        title: "Location Logged",
        description: "Check-in recorded successfully",
      });
      onCheckIn?.({
        clientId,
        projectId,
        location: currentLocation!,
        type: checkInType,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to log location check-in",
        variant: "destructive",
      });
    },
  });

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Location Not Supported",
        description: "Geolocation is not supported by this browser",
        variant: "destructive",
      });
      return;
    }

    setIsTracking(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const locationData: LocationData = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: Date.now(),
        };

        setCurrentLocation(locationData);
        setIsTracking(false);

        // Try to get address from coordinates
        try {
          await reverseGeocode(locationData.latitude, locationData.longitude);
        } catch (error) {
          console.error('Reverse geocoding failed:', error);
        }
      },
      (error) => {
        setIsTracking(false);
        let message = "Failed to get location";
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            message = "Location access denied. Please enable location permissions.";
            break;
          case error.POSITION_UNAVAILABLE:
            message = "Location information is unavailable.";
            break;
          case error.TIMEOUT:
            message = "Location request timed out.";
            break;
        }

        toast({
          title: "Location Error",
          description: message,
          variant: "destructive",
        });
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000, // 1 minute
      }
    );
  };

  const reverseGeocode = async (lat: number, lng: number) => {
    try {
      // Using a simple reverse geocoding approach
      // In a production app, you'd use Google Maps API or similar
      const response = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`
      );
      
      if (response.ok) {
        const data = await response.json();
        const formattedAddress = [
          data.locality,
          data.principalSubdivision,
          data.countryName
        ].filter(Boolean).join(', ');
        
        setAddress(formattedAddress || `${lat.toFixed(6)}, ${lng.toFixed(6)}`);
      }
    } catch (error) {
      console.error('Reverse geocoding error:', error);
      setAddress(`${lat.toFixed(6)}, ${lng.toFixed(6)}`);
    }
  };

  const handleCheckIn = () => {
    if (currentLocation) {
      checkInMutation.mutate({
        clientId,
        projectId,
        location: currentLocation,
        type: checkInType,
      });
    }
  };

  const formatAccuracy = (accuracy: number) => {
    if (accuracy < 10) return "Very High";
    if (accuracy < 50) return "High";
    if (accuracy < 100) return "Medium";
    return "Low";
  };

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy < 10) return "bg-green-100 text-green-800";
    if (accuracy < 50) return "bg-yellow-100 text-yellow-800";
    if (accuracy < 100) return "bg-orange-100 text-orange-800";
    return "bg-red-100 text-red-800";
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Location Check-in
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Get Location Button */}
        {!currentLocation && (
          <Button
            onClick={getCurrentLocation}
            disabled={isTracking}
            className="w-full"
            size="lg"
          >
            {isTracking ? (
              <>
                <Navigation className="h-4 w-4 mr-2 animate-spin" />
                Getting Location...
              </>
            ) : (
              <>
                <MapPin className="h-4 w-4 mr-2" />
                Get Current Location
              </>
            )}
          </Button>
        )}

        {/* Location Information */}
        {currentLocation && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-green-600">
              <CheckCircle className="h-5 w-5" />
              <span className="font-medium">Location Acquired</span>
            </div>

            {address && (
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-sm font-medium text-gray-900 mb-1">Address</div>
                <div className="text-gray-700">{address}</div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <div className="font-medium text-gray-900">Coordinates</div>
                <div className="text-gray-600 font-mono">
                  {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
                </div>
              </div>
              <div>
                <div className="font-medium text-gray-900">Accuracy</div>
                <div className="flex items-center gap-2">
                  <Badge className={getAccuracyColor(currentLocation.accuracy)}>
                    {formatAccuracy(currentLocation.accuracy)}
                  </Badge>
                  <span className="text-xs text-gray-500">
                    ±{currentLocation.accuracy.toFixed(0)}m
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500">
              <Clock className="h-3 w-3" />
              <span>
                {new Date(currentLocation.timestamp).toLocaleString()}
              </span>
            </div>

            {/* Check-in Type Selection */}
            <div className="space-y-2">
              <div className="text-sm font-medium text-gray-900">Check-in Type</div>
              <div className="grid grid-cols-3 gap-2">
                {['arrival', 'departure', 'site_visit'].map((type) => (
                  <Button
                    key={type}
                    variant={checkInType === type ? "default" : "outline"}
                    size="sm"
                    onClick={() => setCheckInType(type as any)}
                    className="text-xs"
                  >
                    {type === 'arrival' ? 'Arrival' : 
                     type === 'departure' ? 'Departure' : 'Site Visit'}
                  </Button>
                ))}
              </div>
            </div>

            {/* Check-in Button */}
            <Button
              onClick={handleCheckIn}
              disabled={checkInMutation.isPending}
              className="w-full"
              size="lg"
            >
              {checkInMutation.isPending ? (
                "Recording Check-in..."
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Record {checkInType === 'arrival' ? 'Arrival' : 
                          checkInType === 'departure' ? 'Departure' : 'Site Visit'}
                </>
              )}
            </Button>

            {/* Refresh Location */}
            <Button
              variant="outline"
              onClick={getCurrentLocation}
              disabled={isTracking}
              className="w-full"
            >
              {isTracking ? (
                <>
                  <Navigation className="h-4 w-4 mr-2 animate-spin" />
                  Updating Location...
                </>
              ) : (
                <>
                  <Navigation className="h-4 w-4 mr-2" />
                  Refresh Location
                </>
              )}
            </Button>
          </div>
        )}

        {/* Location Permission Notice */}
        <div className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg text-sm">
          <AlertCircle className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
          <div className="text-blue-700">
            <div className="font-medium mb-1">Location Permission Required</div>
            <div className="text-blue-600">
              This feature requires location access to record accurate check-ins and site visits.
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}