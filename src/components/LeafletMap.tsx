import L from 'leaflet';
import { useEffect, useRef } from 'react';
import type { ComplaintStatus, PublicMapComplaint } from '../types';

export const PUNE_CENTER: [number, number] = [18.5204, 73.8567];

function getMarkerColor(status: ComplaintStatus): string {
  if (status === 'resolved') return '#15803D'; // Green
  if (status === 'in_progress') return '#EA580C'; // Orange
  return '#DC2626'; // Red (Reported / Submitted / Forwarded / Failed)
}

function getStatusReadable(status: ComplaintStatus): string {
  switch (status) {
    case 'resolved':
      return 'Resolved';
    case 'in_progress':
      return 'In Progress';
    case 'forwarded':
      return 'Forwarded to PMC';
    case 'email_failed':
      return 'Email Failed';
    case 'email_pending':
      return 'Email Pending';
    default:
      return 'Reported';
  }
}

function createPinIcon(color: string, size = 28): L.DivIcon {
  const svg = `<svg width="${size}" height="${size}" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M14 2C8.48 2 4 6.48 4 12C4 19.25 14 26.5 14 26.5C14 26.5 24 19.25 24 12C24 6.48 19.52 2 14 2Z" fill="${color}" stroke="#FFFFFF" stroke-width="2"/>
    <circle cx="14" cy="11.5" r="3.6" fill="#FFFFFF"/>
  </svg>`;
  return L.divIcon({
    html: svg,
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size - 2],
    popupAnchor: [0, -size + 4],
  });
}

function buildSafePopupElement(c: PublicMapComplaint): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.style.minWidth = '210px';
  wrapper.style.maxWidth = '260px';
  wrapper.style.fontSize = '13px';
  wrapper.style.lineHeight = '1.45';

  const header = document.createElement('div');
  header.style.fontWeight = '700';
  header.style.marginBottom = '4px';
  header.textContent = c.wasteCategory;
  wrapper.appendChild(header);

  const meta = document.createElement('div');
  meta.style.fontSize = '11px';
  meta.style.opacity = '0.78';
  meta.style.marginBottom = '6px';
  meta.style.fontFamily = 'monospace';
  meta.textContent = `${c.complaintId} · ${getStatusReadable(c.status)}`;
  wrapper.appendChild(meta);

  const desc = document.createElement('p');
  desc.style.margin = '0 0 6px 0';
  desc.textContent =
    c.description.length > 120 ? `${c.description.slice(0, 117)}...` : c.description;
  wrapper.appendChild(desc);

  const addr = document.createElement('div');
  addr.style.fontSize = '11px';
  addr.style.opacity = '0.85';
  addr.style.marginBottom = '6px';
  addr.textContent = c.address;
  wrapper.appendChild(addr);

  if (c.photoUrl) {
    const img = document.createElement('img');
    img.src = c.photoUrl;
    img.alt = c.wasteCategory;
    img.style.width = '100%';
    img.style.height = '105px';
    img.style.objectFit = 'cover';
    img.style.borderRadius = '6px';
    img.style.marginBottom = '6px';
    wrapper.appendChild(img);
  }

  const link = document.createElement('a');
  link.href = c.googleMapsUrl;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.style.color = '#15803D';
  link.style.fontWeight = '600';
  link.style.fontSize = '12px';
  link.textContent = 'Open in Google Maps →';
  wrapper.appendChild(link);

  return wrapper;
}

interface PickerMapProps {
  mode: 'picker';
  latitude: number;
  longitude: number;
  onChangeLocation: (lat: number, lng: number) => void;
  heightClass?: string;
}

interface PublicMapProps {
  mode: 'public';
  complaints: PublicMapComplaint[];
  showHotspots?: boolean;
  selectedId?: string | null;
  onSelectComplaint?: (complaint: PublicMapComplaint) => void;
  heightClass?: string;
}

interface ReadonlyMapProps {
  mode: 'readonly';
  latitude: number;
  longitude: number;
  status?: ComplaintStatus;
  heightClass?: string;
}

type LeafletMapProps = PickerMapProps | PublicMapProps | ReadonlyMapProps;

export function LeafletMap(props: LeafletMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const pickerMarkerRef = useRef<L.Marker | null>(null);

  const heightClass = props.heightClass || 'h-[360px]';

  // Initialize map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter: [number, number] =
      props.mode === 'public'
        ? PUNE_CENTER
        : [props.latitude, props.longitude];
    const initialZoom = props.mode === 'public' ? 12 : 15;

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: initialZoom,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    // Ensure proper size after flex/grid layout settles
    setTimeout(() => map.invalidateSize(), 150);

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
      pickerMarkerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Picker mode sync
  useEffect(() => {
    if (props.mode !== 'picker' || !mapRef.current || !layerGroupRef.current) return;
    const map = mapRef.current;

    if (!pickerMarkerRef.current) {
      const marker = L.marker([props.latitude, props.longitude], {
        draggable: true,
        icon: createPinIcon('#15803D', 34),
      }).addTo(layerGroupRef.current);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        props.onChangeLocation(pos.lat, pos.lng);
      });

      pickerMarkerRef.current = marker;
    } else {
      const current = pickerMarkerRef.current.getLatLng();
      const moved =
        Math.abs(current.lat - props.latitude) > 0.00001 ||
        Math.abs(current.lng - props.longitude) > 0.00001;
      if (moved) {
        pickerMarkerRef.current.setLatLng([props.latitude, props.longitude]);
        map.flyTo([props.latitude, props.longitude], Math.max(map.getZoom(), 15), {
          duration: 0.6,
        });
      }
    }

    const handleMapClick = (e: L.LeafletMouseEvent) => {
      props.onChangeLocation(e.latlng.lat, e.latlng.lng);
    };
    map.on('click', handleMapClick);
    return () => {
      map.off('click', handleMapClick);
    };
  }, [props]);

  // Readonly mode sync
  useEffect(() => {
    if (props.mode !== 'readonly' || !mapRef.current || !layerGroupRef.current) return;
    const group = layerGroupRef.current;
    group.clearLayers();

    const color = getMarkerColor(props.status || 'submitted');
    L.marker([props.latitude, props.longitude], {
      icon: createPinIcon(color, 32),
    }).addTo(group);

    mapRef.current.setView([props.latitude, props.longitude], 15);
  }, [props]);

  // Public live map & hotspots sync
  useEffect(() => {
    if (props.mode !== 'public' || !mapRef.current || !layerGroupRef.current) return;
    const group = layerGroupRef.current;
    const map = mapRef.current;
    group.clearLayers();

    // Render hotspot density overlays when enabled
    if (props.showHotspots && props.complaints.length > 0) {
      const areaBuckets = new Map<
        string,
        { count: number; latSum: number; lngSum: number; active: number }
      >();

      for (const c of props.complaints) {
        const key = c.area || 'Pune';
        const existing = areaBuckets.get(key) || {
          count: 0,
          latSum: 0,
          lngSum: 0,
          active: 0,
        };
        existing.count += 1;
        existing.latSum += c.latitude;
        existing.lngSum += c.longitude;
        if (c.status !== 'resolved') existing.active += 1;
        areaBuckets.set(key, existing);
      }

      for (const [area, bucket] of areaBuckets.entries()) {
        const avgLat = bucket.latSum / bucket.count;
        const avgLng = bucket.lngSum / bucket.count;
        const radius = 380 + bucket.count * 260;
        const isHigh = bucket.count >= 2;
        const circle = L.circle([avgLat, avgLng], {
          radius,
          color: isHigh ? '#DC2626' : '#EA580C',
          weight: 1.5,
          fillColor: isHigh ? '#EF4444' : '#F97316',
          fillOpacity: Math.min(0.42, 0.14 + bucket.count * 0.08),
        }).addTo(group);

        const tip = document.createElement('div');
        tip.textContent = `${area} Hotspot · ${bucket.count} report${bucket.count > 1 ? 's' : ''} (${bucket.active} active)`;
        circle.bindTooltip(tip, { direction: 'top' });
      }
    }

    for (const c of props.complaints) {
      const isSelected = props.selectedId === c.complaintId;
      const color = getMarkerColor(c.status);
      const marker = L.marker([c.latitude, c.longitude], {
        icon: createPinIcon(color, isSelected ? 36 : 28),
        zIndexOffset: isSelected ? 500 : 0,
      }).addTo(group);

      marker.bindPopup(buildSafePopupElement(c), { maxWidth: 280 });
      marker.on('click', () => {
        props.onSelectComplaint?.(c);
      });

      if (isSelected) {
        map.flyTo([c.latitude, c.longitude], Math.max(map.getZoom(), 14), {
          duration: 0.5,
        });
        marker.openPopup();
      }
    }
  }, [props]);

  return (
    <div
      ref={containerRef}
      className={`w-full ${heightClass} rounded-xl overflow-hidden border border-[#DCE4DE] dark:border-[#23372C] bg-[#EDF2EE] dark:bg-[#111D17]`}
      aria-label="Interactive OpenStreetMap of Pune"
    />
  );
}
