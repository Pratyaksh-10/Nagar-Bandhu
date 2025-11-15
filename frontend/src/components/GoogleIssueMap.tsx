'use client';

import { Wrapper, Status } from '@googlemaps/react-wrapper';
import { useEffect, useRef, useState, ReactElement } from 'react';

interface Issue {
  id: string;
  title: string;
  description: string;
  category: string;
  status: 'pending' | 'in_progress' | 'resolved';
  priority: 'low' | 'medium' | 'high';
  location: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  image_url?: string;
  image_path?: string;
  created_at: string;
  updated_at: string;
}

interface GoogleMapProps {
  center: google.maps.LatLngLiteral;
  zoom: number;
  issues: Issue[];
  onMarkerClick?: (issue: Issue) => void;
}

// Map component that uses the Google Maps JavaScript API
const GoogleMapComponent: React.FC<GoogleMapProps> = ({ 
  center, 
  zoom, 
  issues, 
  onMarkerClick 
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map>();
  const [markers, setMarkers] = useState<google.maps.Marker[]>([]);

  useEffect(() => {
    if (ref.current && !map) {
      const newMap = new window.google.maps.Map(ref.current, {
        center,
        zoom,
        mapTypeId: 'roadmap',
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
          }
        ]
      });
      setMap(newMap);
    }
  }, [ref, map, center, zoom]);

  // Clear existing markers and add new ones when issues change
  useEffect(() => {
    if (!map) return;

    // Clear existing markers
    markers.forEach(marker => marker.setMap(null));
    const newMarkers: google.maps.Marker[] = [];

    console.log('🗺️ Creating markers for', issues.length, 'issues');

    issues.forEach((issue, index) => {
      const lat = issue.location?.latitude;
      const lng = issue.location?.longitude;

      if (!lat || !lng || isNaN(lat) || isNaN(lng)) {
        console.warn(`⚠️ Issue ${issue.id} has invalid coordinates:`, { lat, lng });
        return;
      }

      console.log(`📍 Creating marker ${index + 1}:`, {
        id: issue.id,
        title: issue.title,
        lat,
        lng,
        status: issue.status
      });

      // Determine marker color based on status
      let markerColor = '#dc2626'; // red for pending
      if (issue.status === 'in_progress') markerColor = '#f59e0b'; // amber
      if (issue.status === 'resolved') markerColor = '#059669'; // green

      // Create marker
      const marker = new google.maps.Marker({
        position: { lat, lng },
        map,
        title: issue.title,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: markerColor,
          fillOpacity: 0.8,
          strokeColor: '#ffffff',
          strokeWeight: 2,
        },
        animation: google.maps.Animation.DROP
      });

      // Create info window
      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div style="max-width: 200px;">
            <h3 style="margin: 0 0 8px 0; font-size: 14px; font-weight: bold;">${issue.title}</h3>
            <p style="margin: 0 0 8px 0; font-size: 12px; color: #666;">${issue.description}</p>
            <div style="display: flex; justify-content: space-between; align-items: center; font-size: 11px;">
              <span style="background: ${markerColor}; color: white; padding: 2px 6px; border-radius: 10px;">
                ${issue.status.replace('_', ' ').toUpperCase()}
              </span>
              <span style="color: #888;">${issue.category}</span>
            </div>
          </div>
        `
      });

      // Add click listener
      marker.addListener('click', () => {
        infoWindow.open(map, marker);
        if (onMarkerClick) {
          onMarkerClick(issue);
        }
      });

      newMarkers.push(marker);
    });

    setMarkers(newMarkers);
    console.log(`✅ Created ${newMarkers.length} markers successfully`);

    // Fit map to markers if there are any
    if (newMarkers.length > 0) {
      const bounds = new google.maps.LatLngBounds();
      newMarkers.forEach(marker => {
        const position = marker.getPosition();
        if (position) {
          bounds.extend(position);
        }
      });
      map.fitBounds(bounds);
      
      // Set a reasonable zoom level if there's only one marker
      if (newMarkers.length === 1) {
        map.setZoom(15);
      }
    }

  }, [map, issues, onMarkerClick]);

  return <div ref={ref} style={{ width: '100%', height: '100%' }} />;
};

// Render loading or error states
const render = (status: Status): ReactElement => {
  switch (status) {
    case Status.LOADING:
      return (
        <div className="flex items-center justify-center h-full">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
        </div>
      );
    case Status.FAILURE:
      return (
        <div className="flex items-center justify-center h-full">
          <div className="text-red-500">
            <p>Error loading Google Maps</p>
            <p className="text-sm">Please check your API key configuration</p>
          </div>
        </div>
      );
    default:
      return <></>;
  }
};

interface GoogleIssueMapProps {
  issues: Issue[];
  onMarkerClick?: (issue: Issue) => void;
  className?: string;
}

const GoogleIssueMap: React.FC<GoogleIssueMapProps> = ({ 
  issues, 
  onMarkerClick, 
  className = "w-full h-64"
}) => {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey || apiKey === 'your_google_maps_api_key_here') {
    return (
      <div className={`${className} flex items-center justify-center bg-gray-100 rounded-lg`}>
        <div className="text-center p-4">
          <p className="text-gray-600 font-medium">Google Maps API Key Required</p>
          <p className="text-sm text-gray-500 mt-1">
            Please add your Google Maps API key to the environment variables
          </p>
          <code className="text-xs bg-gray-200 px-2 py-1 rounded mt-2 block">
            NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_key_here
          </code>
        </div>
      </div>
    );
  }

  // Default center (NYC - same as before)
  const defaultCenter = { lat: 40.7128, lng: -74.0060 };

  // Calculate center from issues if available
  const center = issues.length > 0 
    ? {
        lat: issues.reduce((sum, issue) => sum + (issue.location?.latitude || 0), 0) / issues.length,
        lng: issues.reduce((sum, issue) => sum + (issue.location?.longitude || 0), 0) / issues.length
      }
    : defaultCenter;

  console.log('🗺️ GoogleIssueMap rendering with:', {
    issueCount: issues.length,
    center,
    apiKey: apiKey ? 'Present' : 'Missing'
  });

  return (
    <div className={className}>
      <Wrapper apiKey={apiKey} render={render}>
        <GoogleMapComponent
          center={center}
          zoom={12}
          issues={issues}
          onMarkerClick={onMarkerClick}
        />
      </Wrapper>
    </div>
  );
};

export default GoogleIssueMap;
