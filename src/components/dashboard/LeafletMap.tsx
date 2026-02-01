import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default markers in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom marker icons
const createCustomIcon = (color: string) => {
  return L.divIcon({
    html: `<div style="
      background-color: ${color};
      width: 24px;
      height: 24px;
      border-radius: 50%;
      border: 3px solid #ffffff;
      box-shadow: 0 0 12px ${color}, 0 0 24px rgba(255,255,255,0.8);
      animation: pulse 2s infinite;
    "></div>
    <style>
      @keyframes pulse {
        0% { box-shadow: 0 0 12px ${color}, 0 0 24px rgba(255,255,255,0.8); }
        50% { box-shadow: 0 0 24px ${color}, 0 0 48px rgba(255,255,255,0.8); }
        100% { box-shadow: 0 0 12px ${color}, 0 0 24px rgba(255,255,255,0.8); }
      }
    </style>`,
    className: 'custom-marker',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  });
};

// Heat Layer Component
const HeatLayer = () => {
  const map = useMap();

  useEffect(() => {
    // Load leaflet.heat dynamically
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet.heat/dist/leaflet-heat.js';
    script.onload = () => {
      // Sample heat data points (lat, lng, intensity)
      const heatData = [
        [13.0827, 80.2707, 0.9], // Sriharikota - High activity
        [12.9716, 77.5946, 0.8], // Bangalore HQ - High activity
        [28.6139, 77.2090, 0.6], // Delhi Ground Station
        [11.0168, 76.9558, 0.7], // Valiamala Facility
        [19.0760, 72.8777, 0.4], // Mumbai
        [22.5726, 88.3639, 0.3], // Kolkata
        [13.0827, 80.2707, 0.5], // Additional launch activity
      ];

      // Add heat layer
      const heat = (L as any).heatLayer(heatData, {
        radius: 30,
        blur: 20,
        maxZoom: 10,
        gradient: {
          0.2: '#ffff00', // Yellow (visible on satellite)
          0.4: '#ff8800', // Orange
          0.6: '#ff0000', // Red
          0.8: '#ff00ff', // Magenta (high contrast)
          1.0: '#ffffff'  // White (maximum visibility)
        }
      }).addTo(map);
    };
    document.head.appendChild(script);

    return () => {
      // Cleanup if needed
    };
  }, [map]);

  return null;
};

const LeafletMap = () => {
  const position: [number, number] = [20.5937, 78.9629]; // Center of India

  return (
    <div className="w-full h-96 bg-card rounded-lg border border-border overflow-hidden relative">
      {/* HUD-style overlay */}
      <div className="absolute inset-0 pointer-events-none z-[1000]">
        <div className="absolute top-2 left-2 right-2 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
        <div className="absolute bottom-2 left-2 right-2 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
        <div className="absolute left-2 top-2 bottom-2 w-px bg-gradient-to-b from-transparent via-primary/50 to-transparent" />
        <div className="absolute right-2 top-2 bottom-2 w-px bg-gradient-to-b from-transparent via-primary/50 to-transparent" />
      </div>

      <MapContainer
        center={position}
        zoom={5}
        style={{ height: '100%', width: '100%' }}
        className="rounded-lg"
      >
        {/* Satellite imagery tile layer */}
        <TileLayer
          attribution='&copy; <a href="https://www.arcgis.com/">Esri</a> &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        />
        <HeatLayer />
        <Marker
          position={[13.0827, 80.2707]}
          icon={createCustomIcon('#ff0000')}
        >
          <Popup className="bg-card border border-border text-foreground">
            🚀 ISRO Sriharikota Launch Site
          </Popup>
        </Marker>
        <Marker
          position={[12.9716, 77.5946]}
          icon={createCustomIcon('#ffff00')}
        >
          <Popup className="bg-card border border-border text-foreground">
            🏢O Bangalore Headquarters
          </Popup>
        </Marker>
        <Marker
          position={[28.6139, 77.2090]}
          icon={createCustomIcon('#00ffff')}
        >
          <Popup className="bg-card border border-border text-foreground">
            📡 ISTRAC Delhi Ground Station
          </Popup>
        </Marker>
        <Marker
          position={[11.0168, 76.9558]}
          icon={createCustomIcon('#ff00ff')}
        >
          <Popup className="bg-card border border-border text-foreground">
            🛰️ LPSC Valiamala Facility
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
};

export default LeafletMap;