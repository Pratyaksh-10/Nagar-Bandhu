'use client';

import { useEffect, useState, useRef } from 'react';

interface Issue {
  id: string;
  title: string;
  description: string;
  category: string;
  status: 'pending' | 'in_progress' | 'resolved';
  priority?: 'low' | 'medium' | 'high';
  image_url?: string;
  image_path?: string;
  assigned_to?: string;
  resolution_notes?: string;
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  latitude?: number | string;
  longitude?: number | string;
}

interface IssueMapProps {
  issues: Issue[];
  getCategoryInfo: (categoryId: string) => { name: string; emoji: string; color: string };
  onIssueClick?: (issue: Issue) => void;
}

const IssueMap: React.FC<IssueMapProps> = ({ issues, getCategoryInfo, onIssueClick }) => {
  const [isMounted, setIsMounted] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    const loadMap = async () => {
      try {
        // Dynamically import Leaflet
        const L = await import('leaflet');
        
        // Load Leaflet CSS and add custom map styling
        if (typeof document !== 'undefined') {
          const link = document.createElement('link');
          link.rel = 'stylesheet';
          link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
          if (!document.querySelector('link[href*="leaflet.css"]')) {
            document.head.appendChild(link);
          }

          // Add custom map styling
          const style = document.createElement('style');
          style.textContent = `
            .leaflet-container {
              filter: contrast(1.1) saturate(1.1) brightness(1.05);
            }
            .map-tiles {
              filter: hue-rotate(-5deg) contrast(1.05) saturate(0.95);
            }
            .leaflet-popup-content-wrapper {
              background: transparent !important;
              padding: 0 !important;
              border-radius: 16px !important;
              box-shadow: none !important;
            }
            .leaflet-popup-content {
              margin: 0 !important;
              padding: 0 !important;
              width: auto !important;
            }
            .leaflet-popup-tip {
              background: rgba(255,255,255,0.9) !important;
              backdrop-filter: blur(20px) !important;
              border: 1px solid rgba(255,255,255,0.3) !important;
            }
            .leaflet-popup-close-button {
              color: #64748b !important;
              font-size: 18px !important;
              font-weight: bold !important;
              padding: 8px !important;
              background: rgba(255,255,255,0.9) !important;
              border-radius: 50% !important;
              width: 32px !important;
              height: 32px !important;
              text-align: center !important;
              line-height: 16px !important;
              backdrop-filter: blur(20px) !important;
              border: 1px solid rgba(255,255,255,0.3) !important;
              transition: all 0.2s ease !important;
            }
            .leaflet-popup-close-button:hover {
              background: rgba(255,255,255,0.95) !important;
              transform: scale(1.1) !important;
            }
            .leaflet-control-attribution {
              background: rgba(255,255,255,0.8) !important;
              backdrop-filter: blur(8px) !important;
              border-radius: 8px !important;
              border: 1px solid rgba(255,255,255,0.3) !important;
              box-shadow: 0 4px 12px rgba(0,0,0,0.1) !important;
            }
          `;
          if (!document.querySelector('style[data-map-custom]')) {
            style.setAttribute('data-map-custom', 'true');
            document.head.appendChild(style);
          }
        }

        // Fix icon issues with webpack
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
          iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
          iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
          shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
        });

        if (!mapRef.current || mapInstanceRef.current) return;

        // Create map with enhanced styling
        const map = L.map(mapRef.current, {
          center: [40.7128, -74.0060], // NYC coordinates
          zoom: 11,
          zoomControl: false, // We'll add custom controls
          attributionControl: false, // We'll add custom attribution
          preferCanvas: true, // Better performance for many markers
        });

        // Add enhanced tile layer with custom styling
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
          maxZoom: 19,
          className: 'map-tiles', // For custom CSS styling
        }).addTo(map);

        // Add custom attribution in bottom left
        const attribution = L.control.attribution({
          position: 'bottomleft',
          prefix: false
        });
        attribution.addAttribution('<span style="font-size: 10px; color: #64748b; background: rgba(255,255,255,0.8); padding: 2px 6px; border-radius: 8px; backdrop-filter: blur(4px);">© OpenStreetMap contributors</span>');
        attribution.addTo(map);

        mapInstanceRef.current = map;
        setMapLoaded(true);

      } catch (error) {
        console.error('Error loading map:', error);
      }
    };

    loadMap();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [isMounted]);

  // Update markers when issues change
  useEffect(() => {
    if (!mapInstanceRef.current || !mapLoaded) return;

    const L = require('leaflet');
    
    // Clear existing markers
    markersRef.current.forEach(marker => {
      mapInstanceRef.current.removeLayer(marker);
    });
    markersRef.current = [];

    console.log('🗺️ Processing', issues.length, 'issues for map display');

    // Filter issues with valid coordinates - improved parsing
    const issuesWithLocation = issues.filter(issue => {
      // Try multiple coordinate formats
      let lat: number | null = null;
      let lng: number | null = null;

      // Format 1: issue.location.latitude/longitude (API format)
      if (issue.location?.latitude && issue.location?.longitude) {
        lat = Number(issue.location.latitude);
        lng = Number(issue.location.longitude);
      }
      // Format 2: direct latitude/longitude properties
      else if (issue.latitude && issue.longitude) {
        lat = Number(issue.latitude);
        lng = Number(issue.longitude);
      }

      const hasValidCoords = lat !== null && lng !== null && !isNaN(lat) && !isNaN(lng);
      
      console.log(`📍 Issue "${issue.title}":`, {
        id: issue.id,
        lat: lat,
        lng: lng,
        valid: hasValidCoords,
        rawData: {
          location: issue.location,
          latitude: issue.latitude,
          longitude: issue.longitude
        }
      });
      
      return hasValidCoords;
    });

    console.log(`📊 Map Stats:`, {
      totalIssues: issues.length,
      issuesWithLocation: issuesWithLocation.length,
      filtered: issues.length - issuesWithLocation.length
    });

    // If no valid coordinates, show a message
    if (issuesWithLocation.length === 0) {
      console.warn('⚠️ No issues with valid coordinates found!');
      return;
    }

    // If we have issues with coordinates, center the map on the first one
    if (issuesWithLocation.length > 0) {
      const firstIssue = issuesWithLocation[0];
      // Use improved coordinate parsing
      let lat = firstIssue.location?.latitude || Number(firstIssue.latitude);
      let lng = firstIssue.location?.longitude || Number(firstIssue.longitude);
      
      console.log(`🎯 Centering map on first issue: ${lat}, ${lng}`);
      mapInstanceRef.current.setView([lat, lng], 12);
    }

    // Add new markers
    issuesWithLocation.forEach((issue, index) => {
      // Use improved coordinate parsing
      const lat = issue.location?.latitude || Number(issue.latitude);
      const lng = issue.location?.longitude || Number(issue.longitude);
      const category = getCategoryInfo(issue.category);

      console.log(`📍 Creating marker ${index + 1} for "${issue.title}" at ${lat}, ${lng}`);

      // Create custom icon based on status with glassmorphism and 3D pulse animation
      const iconColor = 
        issue.status === 'resolved' ? '#10b981' :
        issue.status === 'in_progress' ? '#f59e0b' : '#ef4444';

      const customIcon = L.divIcon({
        className: 'custom-marker-glass',
        html: `
          <div class="marker-container">
            <!-- Animated pulse rings -->
            <div class="pulse-ring pulse-ring-1" style="border-color: ${iconColor}40;"></div>
            <div class="pulse-ring pulse-ring-2" style="border-color: ${iconColor}30;"></div>
            <div class="pulse-ring pulse-ring-3" style="border-color: ${iconColor}20;"></div>
            
            <!-- Main marker pin -->
            <div class="marker-pin" style="background: linear-gradient(135deg, ${iconColor}ee, ${iconColor}bb);">
              <div class="marker-shadow"></div>
              <div class="marker-glow" style="box-shadow: 0 0 20px ${iconColor}80;"></div>
              <div class="marker-emoji">${category.emoji}</div>
              <div class="marker-tip" style="border-top-color: ${iconColor}bb;"></div>
            </div>
          </div>
          
          <style>
            .custom-marker-glass .marker-container {
              position: relative;
              width: 40px;
              height: 50px;
              display: flex;
              justify-content: center;
              align-items: flex-start;
              cursor: pointer;
              transform-style: preserve-3d;
            }
            
            /* Pulse animation rings */
            .custom-marker-glass .pulse-ring {
              position: absolute;
              top: 8px;
              left: 50%;
              transform: translateX(-50%);
              width: 40px;
              height: 40px;
              border: 2px solid;
              border-radius: 50%;
              animation: pulse-animation 2s cubic-bezier(0.455, 0.03, 0.515, 0.955) infinite;
              opacity: 0;
            }
            
            .custom-marker-glass .pulse-ring-1 {
              animation-delay: 0s;
            }
            
            .custom-marker-glass .pulse-ring-2 {
              animation-delay: 0.5s;
            }
            
            .custom-marker-glass .pulse-ring-3 {
              animation-delay: 1s;
            }
            
            @keyframes pulse-animation {
              0% {
                opacity: 1;
                transform: translateX(-50%) scale(0.5);
              }
              50% {
                opacity: 0.7;
              }
              100% {
                opacity: 0;
                transform: translateX(-50%) scale(2);
              }
            }
            
            /* Main marker pin with glassmorphism */
            .custom-marker-glass .marker-pin {
              position: relative;
              width: 32px;
              height: 32px;
              border-radius: 50% 50% 50% 0;
              transform: rotate(-45deg);
              backdrop-filter: blur(8px);
              border: 1px solid rgba(255, 255, 255, 0.2);
              box-shadow: 
                0 8px 32px rgba(0, 0, 0, 0.12),
                inset 0 2px 4px rgba(255, 255, 255, 0.2),
                inset 0 -2px 4px rgba(0, 0, 0, 0.1);
              transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
              animation: float 3s ease-in-out infinite;
              z-index: 10;
            }
            
            .custom-marker-glass .marker-pin:hover {
              transform: rotate(-45deg) scale(1.1);
              box-shadow: 
                0 12px 40px rgba(0, 0, 0, 0.18),
                inset 0 2px 6px rgba(255, 255, 255, 0.3),
                inset 0 -2px 6px rgba(0, 0, 0, 0.15);
            }
            
            /* Floating animation */
            @keyframes float {
              0%, 100% {
                transform: rotate(-45deg) translateY(0px);
              }
              50% {
                transform: rotate(-45deg) translateY(-3px);
              }
            }
            
            /* Marker shadow */
            .custom-marker-glass .marker-shadow {
              position: absolute;
              bottom: -8px;
              left: 2px;
              width: 28px;
              height: 8px;
              background: rgba(0, 0, 0, 0.2);
              border-radius: 50%;
              filter: blur(3px);
              transform: rotate(45deg);
              animation: shadow-pulse 3s ease-in-out infinite;
            }
            
            @keyframes shadow-pulse {
              0%, 100% {
                opacity: 0.2;
                transform: rotate(45deg) scale(1);
              }
              50% {
                opacity: 0.4;
                transform: rotate(45deg) scale(1.1);
              }
            }
            
            /* Glow effect */
            .custom-marker-glass .marker-glow {
              position: absolute;
              top: -4px;
              left: -4px;
              right: -4px;
              bottom: -4px;
              border-radius: 50% 50% 50% 0;
              opacity: 0.6;
              animation: glow-pulse 2s ease-in-out infinite alternate;
            }
            
            @keyframes glow-pulse {
              0% {
                opacity: 0.4;
              }
              100% {
                opacity: 0.8;
              }
            }
            
            /* Emoji inside marker */
            .custom-marker-glass .marker-emoji {
              position: absolute;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%) rotate(45deg);
              font-size: 16px;
              z-index: 20;
              text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
              filter: drop-shadow(0 1px 2px rgba(255, 255, 255, 0.5));
            }
            
            /* Marker tip/point */
            .custom-marker-glass .marker-tip {
              position: absolute;
              bottom: -6px;
              right: -6px;
              width: 0;
              height: 0;
              border-left: 6px solid transparent;
              border-right: 6px solid transparent;
              border-top: 8px solid;
              transform: rotate(45deg);
              filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
            }
          </style>
        `,
        iconSize: [40, 50],
        iconAnchor: [20, 45],
        popupAnchor: [0, -45],
      });

      const marker = L.marker([lat, lng], { icon: customIcon });

      // Create popup content
      const getImageUrl = (imageUrl?: string) => {
        if (!imageUrl) return null;
        
        // Handle different possible formats
        if (imageUrl.startsWith('http')) return imageUrl;
        if (imageUrl.startsWith('/')) return `http://localhost:5000${imageUrl}`;
        if (imageUrl.includes('uploads/')) return `http://localhost:5000/${imageUrl}`;
        return `http://localhost:5000/uploads/issues/${imageUrl}`;
      };

      const imageUrl = getImageUrl(issue.image_url || issue.image_path);
      
      const popupContent = `
        <div style="
          max-width: 280px; 
          padding: 0;
          border-radius: 16px;
          overflow: hidden;
          background: linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.85) 100%);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255,255,255,0.3);
          box-shadow: 0 20px 40px rgba(0,0,0,0.1), 0 8px 16px rgba(0,0,0,0.05);
        ">
          ${imageUrl ? `
            <div style="position: relative; overflow: hidden;">
              <img 
                src="${imageUrl}" 
                alt="Issue image"
                style="
                  width: 100%; 
                  height: 160px; 
                  object-fit: cover; 
                  border-radius: 0;
                  transition: transform 0.3s ease;
                "
                onerror="this.style.display='none'"
                onmouseover="this.style.transform='scale(1.05)'"
                onmouseout="this.style.transform='scale(1)'"
              />
              <div style="
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.1) 100%);
              "></div>
            </div>
          ` : ''}
          
          <div style="padding: 20px;">
            <h4 style="
              margin: 0 0 12px 0; 
              font-size: 16px; 
              font-weight: 700; 
              color: #1e293b;
              line-height: 1.3;
              text-shadow: 0 1px 2px rgba(255,255,255,0.5);
            ">
              ${issue.title}
            </h4>
            
            <p style="
              margin: 0 0 16px 0; 
              font-size: 13px; 
              color: #64748b; 
              line-height: 1.4;
              font-weight: 500;
            ">
              ${issue.description.length > 120 ? issue.description.substring(0, 120) + '...' : issue.description}
            </p>
            
            <div style="
              display: flex; 
              justify-content: space-between; 
              align-items: center; 
              font-size: 12px;
              margin-top: 16px;
            ">
              <span style="
                background: linear-gradient(135deg, ${iconColor}ee, ${iconColor}bb);
                color: white;
                padding: 6px 12px;
                border-radius: 20px;
                text-transform: capitalize;
                font-weight: 600;
                font-size: 11px;
                box-shadow: 0 4px 12px ${iconColor}40;
                border: 1px solid ${iconColor}aa;
              ">${issue.status.replace('_', ' ')}</span>
              
              <span style="
                color: #8b5cf6;
                font-weight: 600;
                background: linear-gradient(135deg, rgba(139,92,246,0.1), rgba(167,139,250,0.1));
                padding: 4px 8px;
                border-radius: 12px;
                border: 1px solid rgba(139,92,246,0.2);
              ">${category.name}</span>
            </div>
          </div>
        </div>
      `;

      marker.bindPopup(popupContent);

      // Add click handler
      marker.on('click', () => {
        if (onIssueClick) {
          onIssueClick(issue);
        }
      });

      marker.addTo(mapInstanceRef.current);
      markersRef.current.push(marker);
    });

    console.log(`✅ Successfully created ${markersRef.current.length} markers on the map!`);

    // Fit map to show all markers if there are any
    if (issuesWithLocation.length > 0) {
      const group = new L.featureGroup(markersRef.current);
      mapInstanceRef.current.fitBounds(group.getBounds().pad(0.1));
      console.log(`🗺️ Map bounds fitted to show all ${issuesWithLocation.length} markers`);
    }

  }, [issues, mapLoaded, getCategoryInfo, onIssueClick]);

  if (!isMounted) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-100 rounded-lg">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-gray-600">Initializing map...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-96 rounded-2xl overflow-hidden border border-white/20 shadow-2xl backdrop-blur-sm">
      {/* Glassmorphism overlay background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/30 to-indigo-100/30 backdrop-blur-sm pointer-events-none"></div>
      
      <div ref={mapRef} className="w-full h-full" />
      
      {!mapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-100/80 to-slate-200/80 backdrop-blur-md">
          <div className="text-center p-8 rounded-2xl bg-white/20 backdrop-blur-xl border border-white/30 shadow-xl">
            <div className="w-10 h-10 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-700 font-medium">Loading map...</p>
            <p className="text-slate-500 text-sm mt-1">Preparing your civic dashboard</p>
          </div>
        </div>
      )}

      {/* Enhanced Map stats overlay with glassmorphism */}
      <div className="absolute top-6 left-6 bg-white/10 backdrop-blur-xl rounded-2xl px-6 py-4 shadow-xl border border-white/20 hover:bg-white/15 transition-all duration-300">
        <div className="text-sm text-slate-700">
          <div className="font-bold text-slate-800 text-lg flex items-center gap-2">
            <div className="w-3 h-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full animate-pulse"></div>
            {issues.filter(issue => {
              const lat = issue.location?.latitude || Number(issue.latitude);
              const lng = issue.location?.longitude || Number(issue.longitude);
              return lat && lng && !isNaN(lat) && !isNaN(lng);
            }).length} Issues Mapped
          </div>
          <div className="text-xs text-slate-600 mt-2 flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            Click markers for details
          </div>
        </div>
      </div>

      {/* Enhanced Debug info overlay with glassmorphism */}
      <div className="absolute top-6 right-6 bg-gradient-to-br from-indigo-500/10 to-purple-600/10 backdrop-blur-xl rounded-2xl px-6 py-4 shadow-xl border border-indigo-200/30 hover:from-indigo-500/15 hover:to-purple-600/15 transition-all duration-300">
        <div className="text-xs text-indigo-700">
          <div className="font-bold text-indigo-800 mb-3 flex items-center gap-2">
            <div className="w-2 h-2 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full"></div>
            System Status
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span>Total Issues:</span>
              <span className="font-mono font-bold text-indigo-900">{issues.length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>With Coordinates:</span>
              <span className="font-mono font-bold text-green-700">{issues.filter(issue => {
                const lat = issue.location?.latitude || Number(issue.latitude);
                const lng = issue.location?.longitude || Number(issue.longitude);
                return lat && lng && !isNaN(lat) && !isNaN(lng);
              }).length}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Map Status:</span>
              <span className="font-mono font-bold">{mapLoaded ? '🟢 Ready' : '🟡 Loading'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Active Markers:</span>
              <span className="font-mono font-bold text-blue-700">{markersRef.current.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Map controls overlay */}
      <div className="absolute bottom-6 right-6 bg-white/10 backdrop-blur-xl rounded-2xl p-3 shadow-xl border border-white/20">
        <div className="flex flex-col gap-2">
          <button 
            onClick={() => mapInstanceRef.current?.zoomIn()}
            className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-xl flex items-center justify-center text-slate-700 hover:text-slate-900 transition-all duration-200 hover:scale-110"
            title="Zoom In"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
          </button>
          <button 
            onClick={() => mapInstanceRef.current?.zoomOut()}
            className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-xl flex items-center justify-center text-slate-700 hover:text-slate-900 transition-all duration-200 hover:scale-110"
            title="Zoom Out"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 12H6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default IssueMap;
