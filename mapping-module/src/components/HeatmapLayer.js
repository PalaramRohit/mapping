import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import 'leaflet.heat';

export default function HeatmapLayer({ points = [], radius = 25, max = 1 }) {
  const map = useMap();
  const heatLayer = useRef(null);

  useEffect(() => {
    if (!map) return;

    // Remove existing heat layer if it exists
    if (heatLayer.current) {
      map.removeLayer(heatLayer.current);
      heatLayer.current = null;
    }

    // Only proceed if we have points
    if (points.length === 0) return;

    // Prepare heat points
    const heatPoints = points
      .filter(p => p && Number.isFinite(p.lat) && Number.isFinite(p.lng))
      .map(p => [p.lat, p.lng, Math.max(0.1, Math.min(1, p.value || 0.5))]);

    if (heatPoints.length > 0) {
      try {
        // Create new heat layer
        heatLayer.current = window.L.heatLayer(heatPoints, {
          radius: radius,
          max: max,
          gradient: { 
            0.1: 'blue',
            0.3: 'cyan',
            0.5: 'lime',
            0.7: 'yellow',
            0.9: 'red'
          },
          blur: 15,
          maxZoom: 17,
        });

        // Add to map
        heatLayer.current.addTo(map);

        // Fit map to show all points
        const bounds = heatPoints.map(p => [p[0], p[1]]);
        map.fitBounds(bounds);

      } catch (error) {
        console.error('Error initializing heatmap:', error);
      }
    }

    // Cleanup
    return () => {
      if (heatLayer.current) {
        map.removeLayer(heatLayer.current);
      }
    };
  }, [map, points, radius, max]);

  return null;
}
