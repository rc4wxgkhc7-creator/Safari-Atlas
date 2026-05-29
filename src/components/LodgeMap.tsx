import { useEffect, useRef, useState } from "react";
import type * as LType from "leaflet";
import type { Lodge } from "@/lib/lodges";

let L: typeof LType | null = null;

// Centre on Africa.
const AFRICA_CENTER: LType.LatLngTuple = [-8, 25];
const AFRICA_ZOOM = 3;

function makeIcon() {
  return L!.divIcon({
    className: "lodge-pin",
    html: `<div class="lodge-pin-dot"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  });
}

type Props = {
  lodges: Lodge[];
  onSelect: (lodge: Lodge) => void;
};

export function LodgeMap({ lodges, onSelect }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LType.Map | null>(null);
  const layerRef = useRef<LType.LayerGroup | null>(null);
  const [ready, setReady] = useState(false);

  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  // Init (client-only dynamic import).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!L) {
        const mod = await import("leaflet");
        L = mod.default ?? (mod as unknown as typeof LType);
      }
      if (cancelled || !containerRef.current || mapRef.current) return;
      const m = L.map(containerRef.current, {
        center: AFRICA_CENTER,
        zoom: AFRICA_ZOOM,
        zoomControl: true,
        attributionControl: true,
      });
      // Muted CARTO Positron basemap — quieter than default OSM.
      L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
        maxZoom: 19,
        subdomains: ["a", "b", "c", "d"],
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
      }).addTo(m);
      layerRef.current = L.layerGroup().addTo(m);
      mapRef.current = m;

      const onSettled = () => {
        requestAnimationFrame(() => mapRef.current?.invalidateSize());
      };
      m.on("zoomend", onSettled);
      m.on("moveend", onSettled);

      setReady(true);
    })();
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  // Render markers.
  useEffect(() => {
    if (!ready || !layerRef.current || !L) return;
    layerRef.current.clearLayers();
    lodges.forEach((lodge) => {
      const marker = L!.marker([lodge.lat, lodge.lng], { icon: makeIcon() });
      marker.on("click", () => onSelectRef.current(lodge));
      marker.bindTooltip(lodge.name, { direction: "top", offset: [0, -8] });
      marker.addTo(layerRef.current!);
    });
  }, [lodges, ready]);

  return (
    <div className="relative h-full w-full">
      <div ref={containerRef} className="h-full w-full" />
    </div>
  );
}
