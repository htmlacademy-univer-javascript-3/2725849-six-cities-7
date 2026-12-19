import { icon, layerGroup, map, marker, tileLayer } from 'leaflet';
import type { Map as LeafletMap, Marker } from 'leaflet';
import { useEffect, useRef } from 'react';
import type { Coordinates, Offer } from '../../types/offer';
import 'leaflet/dist/leaflet.css';

const TILE_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
const MAP_ZOOM = 12;

const defaultPin = icon({
  iconUrl: 'img/pin.svg',
  iconSize: [27, 39],
  iconAnchor: [13.5, 39],
});

const activePin = icon({
  iconUrl: 'img/pin-active.svg',
  iconSize: [27, 39],
  iconAnchor: [13.5, 39],
});

type OfferMapProps = {
  className: string;
  center: Coordinates;
  offers: Pick<Offer, 'id' | 'title' | 'location'>[];
  activeOfferId?: Offer['id'] | null;
};

function OfferMap({ className, center, offers, activeOfferId }: OfferMapProps): JSX.Element {
  const mapContainer = useRef<HTMLElement>(null);
  const mapInstance = useRef<LeafletMap | null>(null);
  const markers = useRef<{ id: Offer['id']; pin: Marker }[]>([]);
  const { latitude, longitude } = center;

  useEffect(() => {
    if (!mapContainer.current) {
      return;
    }

    const leafletMap = map(mapContainer.current, { scrollWheelZoom: false });
    tileLayer(TILE_URL, { attribution: ATTRIBUTION, maxZoom: 19 }).addTo(leafletMap);
    mapInstance.current = leafletMap;

    return () => {
      leafletMap.remove();
      mapInstance.current = null;
    };
  }, []);

  useEffect(() => {
    mapInstance.current?.setView([latitude, longitude], MAP_ZOOM);
  }, [latitude, longitude]);

  useEffect(() => {
    if (!mapInstance.current) {
      return;
    }

    const markerLayer = layerGroup().addTo(mapInstance.current);
    markers.current = offers.map(({ id, location, title }) => ({
      id,
      pin: marker([location.latitude, location.longitude], {
        icon: defaultPin,
        title,
        alt: title,
      }).addTo(markerLayer),
    }));

    return () => {
      markerLayer.remove();
      markers.current = [];
    };
  }, [offers]);

  useEffect(() => {
    markers.current.forEach(({ id, pin }) => {
      pin.setIcon(id === activeOfferId ? activePin : defaultPin);
    });
  }, [offers, activeOfferId]);

  return <section className={className} ref={mapContainer} aria-label="Map of rental offers" />;
}

export default OfferMap;
