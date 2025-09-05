import { useCallback, useEffect, useRef, useState } from "react";
import { Wrapper, Status } from "@googlemaps/react-wrapper";
import { useQuery } from "@tanstack/react-query";
import type { FountainWithDetails } from "@shared/schema";

interface GoogleMapProps {
  fountains?: FountainWithDetails[];
  center?: { lat: number; lng: number };
  zoom?: number;
  height?: string;
  onFountainClick?: (fountain: FountainWithDetails) => void;
  className?: string;
}

const render = (status: Status) => {
  if (status === Status.LOADING) return <div>Loading...</div>;
  if (status === Status.FAILURE) return <div>Error loading map</div>;
  return null;
};

function MapComponent({
  fountains = [],
  center = { lat: 40.7831, lng: -73.9712 }, // NYC default
  zoom = 13,
  height = "400px",
  onFountainClick,
  className = "",
}: GoogleMapProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map>();

  useEffect(() => {
    if (ref.current && !map) {
      const newMap = new window.google.maps.Map(ref.current, {
        center,
        zoom,
        styles: [
          {
            featureType: "poi.business",
            stylers: [{ visibility: "off" }],
          },
          {
            featureType: "poi.medical",
            stylers: [{ visibility: "off" }],
          },
        ],
      });
      setMap(newMap);
    }
  }, [ref, map, center, zoom]);

  useEffect(() => {
    if (map && fountains.length > 0) {
      // Clear existing markers
      const markers: google.maps.Marker[] = [];

      fountains.forEach((fountain) => {
        const marker = new google.maps.Marker({
          position: {
            lat: parseFloat(fountain.latitude),
            lng: parseFloat(fountain.longitude),
          },
          map,
          title: fountain.name,
          icon: {
            url:
              "data:image/svg+xml;charset=UTF-8," +
              encodeURIComponent(`
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="16" cy="16" r="12" fill="#3B82F6" stroke="white" stroke-width="3"/>
                <circle cx="16" cy="16" r="6" fill="white"/>
              </svg>
            `),
            scaledSize: new google.maps.Size(32, 32),
            anchor: new google.maps.Point(16, 16),
          },
        });

        const infoWindow = new google.maps.InfoWindow({
          content: `
            <div style="padding: 8px; font-family: Inter, sans-serif;">
              <h3 style="margin: 0 0 4px 0; font-size: 16px; font-weight: 600;">${fountain.name}</h3>
              <p style="margin: 0 0 8px 0; font-size: 14px; color: #666;">${fountain.address}</p>
              <div style="display: flex; align-items: center; gap: 8px;">
                <div style="display: flex; gap: 2px;">
                  ${Array.from(
                    { length: 5 },
                    (_, i) => `
                    <span style="color: ${i < Math.floor(fountain.averageRating || 0) ? "#fbbf24" : "#d1d5db"};">★</span>
                  `,
                  ).join("")}
                </div>
                <span style="font-size: 14px; color: #666;">${(fountain.averageRating || 0).toFixed(1)} (${fountain.reviewCount || 0})</span>
              </div>
            </div>
          `,
        });

        marker.addListener("click", () => {
          infoWindow.open(map, marker);
          if (onFountainClick) {
            onFountainClick(fountain);
          }
        });

        markers.push(marker);
      });

      // Fit bounds to show all markers if there are multiple
      if (fountains.length > 1) {
        const bounds = new google.maps.LatLngBounds();
        fountains.forEach((fountain) => {
          bounds.extend({
            lat: parseFloat(fountain.latitude),
            lng: parseFloat(fountain.longitude),
          });
        });
        map.fitBounds(bounds);
      }

      return () => {
        markers.forEach((marker) => marker.setMap(null));
      };
    }
  }, [map, fountains, onFountainClick]);

  return (
    <div
      ref={ref}
      style={{ height }}
      className={className}
      data-testid="google-map"
    />
  );
}

export default function GoogleMap(props: GoogleMapProps) {
  const { data: config, isLoading } = useQuery({
    queryKey: ["/api/config"],
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  if (isLoading) {
    return (
      <div
        className="flex items-center justify-center bg-muted rounded-lg"
        style={{ height: props.height || "400px" }}
      >
        <div className="text-center">
          <div className="text-muted-foreground">Loading map...</div>
        </div>
      </div>
    );
  }

  const apiKey = config?.googleMapsApiKey;

  if (!apiKey) {
    return (
      <div
        className="flex items-center justify-center bg-muted rounded-lg"
        style={{ height: props.height || "400px" }}
      >
        <div className="text-center">
          <div className="text-muted-foreground">
            Google Maps API key not configured
          </div>
        </div>
      </div>
    );
  }

  return (
    <Wrapper apiKey={apiKey} render={render} libraries={["places"]}>
      <MapComponent {...props} />
    </Wrapper>
  );
}
