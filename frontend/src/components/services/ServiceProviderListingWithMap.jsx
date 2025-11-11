"use client";
import React, { useState, useEffect, useMemo } from "react";
import { GoogleMap, InfoWindow, Marker } from "@react-google-maps/api";
import ServiceProviderCard from "./ServiceProviderCard";

function ServiceProviderListingWithMap({
  visibleData,
  selected_languageCode,
  params,
  latitude,
  longitude,
}) {
  const [activeMarker, setActiveMarker] = useState(null);

  // Group markers by their position (latitude and longitude)
  const groupedMarkers = useMemo(() => {
    if (visibleData && visibleData.length > 0) {
      return visibleData.reduce((groups, provider) => {
        const { firstName, lastName, _id, location } = provider;
        const position = {
          lat: location.coordinates[1],
          lng: location.coordinates[0],
        };
        const fullName = `${firstName} ${lastName}`;

        // Group by position (lat, lng)
        const positionKey = `${position.lat},${position.lng}`;
        if (!groups[positionKey]) {
          groups[positionKey] = [];
        }

        groups[positionKey].push({
          id: _id,
          name: fullName,
          position,
          ...provider,
          category: provider.category, // You can include other data like category
        });

        return groups;
      }, {});
    }
    return {};
  }, [visibleData]);

  const [center, setCenter] = useState({
    lat: 36.7783, // Default to California (or another fallback location)
    lng: 119.4179,
  });
  const [zoom, setZoom] = useState(10); // Default zoom level for a broader view

  const handleActiveMarker = (markerId) => {
    if (markerId === activeMarker) {
      return;
    }
    setActiveMarker(markerId);
  };

  const handleOnLoad = (map) => {
    // If latitude and longitude are passed, directly update the map's center and zoom
    if (latitude && longitude) {
      setCenter({ lat: latitude, lng: longitude });
      setZoom(18); // Higher zoom level for a more focused view
    } else {
      const bounds = new google.maps.LatLngBounds();
      Object.values(groupedMarkers).forEach((group) => {
        group.forEach(({ position }) => bounds.extend(position));
      });
      map.fitBounds(bounds);
      setZoom(10); // Default zoom for a broader view
    }
  };

  // Center the map when latitude and longitude are provided
  useEffect(() => {
    if (latitude && longitude) {
      setCenter({ lat: latitude, lng: longitude });
      setZoom(18); // Higher zoom level when specific coordinates are provided
    }
  }, [latitude, longitude]);

  // Fallback to the first group of markers if no latitude or longitude is provided
  useEffect(() => {
    if (!latitude && !longitude && Object.keys(groupedMarkers).length > 0) {
      const firstGroup = Object.values(groupedMarkers)[0];
      setCenter(firstGroup[0].position); // Set center to the first marker in the first group
      setZoom(10); // Default zoom level for a broader view
    }
  }, [groupedMarkers, latitude, longitude]);

  return (
    <GoogleMap
      onLoad={handleOnLoad}
      onClick={() => setActiveMarker(null)}
      mapContainerStyle={{ width: "100vw", height: "100vh" }}
      center={center}
      zoom={zoom}
    >
      {Object.keys(groupedMarkers).map((positionKey) => {
        const categoryMarkers = groupedMarkers[positionKey];

        // If there are multiple markers at the same position, show them in the InfoWindow
        const firstMarker = categoryMarkers[0]; // First marker at this location

        return (
          <Marker
            key={positionKey}
            position={firstMarker.position}
            onClick={() => handleActiveMarker(positionKey)}
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              fillColor: "blue",
              fillOpacity: 0.8,
              strokeColor: "blue",
              strokeWeight: 2,
              scale: 10,
            }}
          >
            {activeMarker === positionKey ? (
              <InfoWindow onCloseClick={() => setActiveMarker(null)}>
                <div>
                  {categoryMarkers.map((item, index) => (
                    <ServiceProviderCard
                      index={index}
                      params={params}
                      selected_languageCode={selected_languageCode}
                      item={item}
                    />
                  ))}
                </div>
              </InfoWindow>
            ) : null}
          </Marker>
        );
      })}
    </GoogleMap>
  );
}

export default ServiceProviderListingWithMap;
