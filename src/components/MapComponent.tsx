import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import { Place, Coordinates } from '../types';

// Fix Leaflet marker icons
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface MapComponentProps {
  places: Place[];
  center: Coordinates;
  selectedPlace?: Place | null;
  onPlaceSelect: (place: Place) => void;
}

function ChangeView({ center }: { center: Coordinates }) {
  const map = useMap();
  map.setView([center.lat, center.lng], 13);
  return null;
}

const MapComponent: React.FC<MapComponentProps> = ({ places, center, selectedPlace, onPlaceSelect }) => {
  return (
    <div className="w-full h-full min-h-[400px] relative rounded-xl overflow-hidden shadow-lg border border-slate-800">
      <MapContainer center={[center.lat, center.lng]} zoom={13} scrollWheelZoom={true} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ChangeView center={center} />
        {places.map((place) => (
          <Marker 
            key={place.id} 
            position={[place.coordinates.lat, place.coordinates.lng]}
            eventHandlers={{
              click: () => onPlaceSelect(place),
            }}
          >
            <Tooltip 
              permanent 
              direction="top" 
              offset={[0, -40]} 
              className="custom-map-tooltip"
            >
              {place.name}
            </Tooltip>
            <Popup className="dark-popup">
              <div className="p-1">
                <h3 className="font-bold text-slate-100">{place.name}</h3>
                <p className="text-xs text-slate-400">{place.category}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {place.accessibilityFeatures.slice(0, 2).map(f => (
                    <span key={f} className="bg-blue-900/50 text-blue-400 text-[10px] px-1.5 py-0.5 rounded uppercase font-semibold border border-blue-500/30">
                      {f.replace('_', ' ')}
                    </span>
                  ))}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapComponent;
