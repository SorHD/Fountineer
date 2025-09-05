import { useCallback, useEffect, useRef, useState } from "react";
import { Wrapper, Status } from "@googlemaps/react-wrapper";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";

interface LocationPickerProps {
  onLocationSelect: (location: {
    lat: number;
    lng: number;
    address: string;
    placeId?: string;
  }) => void;
  defaultCenter?: { lat: number; lng: number };
  height?: string;
  className?: string;
}

const render = (status: Status) => {
  if (status === Status.LOADING) return <div>Loading...</div>;
  if (status === Status.FAILURE) return <div>Error loading map</div>;
  return null;
};

function LocationPickerMap({
  onLocationSelect,
  defaultCenter = { lat: 40.7831, lng: -73.9712 },
  height = "300px",
  className = "",
}: LocationPickerProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map>();
  const [marker, setMarker] = useState<google.maps.Marker>();
  const [geocoder, setGeocoder] = useState<google.maps.Geocoder>();

  useEffect(() => {
    if (mapRef.current && !map) {
      const newMap = new window.google.maps.Map(mapRef.current, {
        center: defaultCenter,
        zoom: 13,
        clickableIcons: false,
      });

      const newMarker = new google.maps.Marker({
        position: defaultCenter,
        map: newMap,
        draggable: true,
        icon: {
          url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(`
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 0C31.046 0 40 8.954 40 20S31.046 40 20 40 0 31.046 0 20 8.954 0 20 0z" fill="#EF4444"/>
              <circle cx="20" cy="20" r="8" fill="white"/>
            </svg>
          `),
          scaledSize: new google.maps.Size(40, 40),
          anchor: new google.maps.Point(20, 40),
        },
      });

      const newGeocoder = new google.maps.Geocoder();

      setMap(newMap);
      setMarker(newMarker);
      setGeocoder(newGeocoder);

      // Set up click handler
      newMap.addListener("click", (event: google.maps.MapMouseEvent) => {
        if (event.latLng) {
          const lat = event.latLng.lat();
          const lng = event.latLng.lng();

          newMarker.setPosition({ lat, lng });

          // Reverse geocode to get address
          newGeocoder.geocode({ location: { lat, lng } }, (results, status) => {
            if (status === "OK" && results && results[0]) {
              onLocationSelect({
                lat,
                lng,
                address: results[0].formatted_address,
                placeId: results[0].place_id,
              });
            }
          });
        }
      });

      // Set up marker drag handler
      newMarker.addListener("dragend", () => {
        const position = newMarker.getPosition();
        if (position) {
          const lat = position.lat();
          const lng = position.lng();

          newGeocoder.geocode({ location: { lat, lng } }, (results, status) => {
            if (status === "OK" && results && results[0]) {
              onLocationSelect({
                lat,
                lng,
                address: results[0].formatted_address,
                placeId: results[0].place_id,
              });
            }
          });
        }
      });
    }
  }, [mapRef, map, onLocationSelect, defaultCenter]);

  const getCurrentLocation = useCallback(() => {
    if (navigator.geolocation && map && marker) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          map.setCenter({ lat, lng });
          map.setZoom(16);
          marker.setPosition({ lat, lng });

          geocoder?.geocode({ location: { lat, lng } }, (results, status) => {
            if (status === "OK" && results && results[0]) {
              onLocationSelect({
                lat,
                lng,
                address: results[0].formatted_address,
                placeId: results[0].place_id,
              });
            }
          });
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );
    }
  }, [map, marker, geocoder, onLocationSelect]);

  return (
    <div className={className}>
      <div className="mb-4">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={getCurrentLocation}
          className="w-full"
          data-testid="button-current-location"
        >
          <MapPin className="h-4 w-4 mr-2" />
          Use Current Location
        </Button>
      </div>
      <div 
        ref={mapRef} 
        style={{ height }} 
        className="rounded-lg border"
        data-testid="location-picker-map"
      />
    </div>
  );
}

export default function LocationPicker(props: LocationPickerProps) {
  const { data: config, isLoading } = useQuery({
    queryKey: ["/api/config"],
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center bg-muted rounded-lg" style={{ height: props.height || "300px" }}>
        <div className="text-center">
          <div className="text-muted-foreground">Loading map...</div>
        </div>
      </div>
    );
  }

  const apiKey = config?.googleMapsApiKey;

  if (!apiKey) {
    return (
      <div className="flex items-center justify-center bg-muted rounded-lg" style={{ height: props.height || "300px" }}>
        <div className="text-center">
          <div className="text-muted-foreground">Google Maps API key not configured</div>
        </div>
      </div>
    );
  }

  return (
    <Wrapper apiKey={apiKey} render={render} libraries={["places"]}>
      <LocationPickerMap {...props} />
    </Wrapper>
  );
}