import React, { useState } from 'react';
import {
  AdvancedMarker,
  APIProvider,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin, Navigation, Phone, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext';

// Trabzon / Ortahisar, Çarşı Mahallesi Alacahan Sokak approximate center
// Used strictly as the initial viewport for our own shop address display.
const DEFAULT_SHOP_POSITION = { lat: 41.0056, lng: 39.7224 };

interface ShopLocationMarkerProps {
  address: string;
  phone: string;
  workingHours: string;
  directionsUrl: string;
}

const ShopLocationMarker: React.FC<ShopLocationMarkerProps> = ({
  address,
  phone,
  workingHours,
  directionsUrl,
}) => {
  const [infoOpen, setInfoOpen] = useState(true);
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={DEFAULT_SHOP_POSITION}
        title="Trabzon Baskı Merkezi — Ortahisar"
        onClick={() => setInfoOpen((prev) => !prev)}
      >
        <Pin
          background="#0098E5"
          borderColor="#001C3E"
          glyphColor="#FFFFFF"
          scale={1.15}
        />
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={270}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-[#001C3E] font-sans">
            <div className="flex items-center gap-1.5 font-bold text-sm text-[#001C3E]">
              <MapPin className="w-4 h-4 text-[#0098E5] shrink-0" />
              <span>Trabzon Baskı Merkezi</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#3D526D]">{address}</p>
            <div className="mt-2 flex flex-col gap-1 text-[11px] text-[#3D526D]">
              <span className="inline-flex items-center gap-1">
                <Phone className="w-3 h-3 text-[#0098E5]" />
                {phone}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#F4006B]" />
                {workingHours}
              </span>
            </div>
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0098E5] hover:bg-[#007BC0] text-white text-xs font-semibold transition-colors"
            >
              <Navigation className="w-3 h-3" />
              <span>Yol Tarifi Al</span>
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

interface TrabzonGoogleMapProps {
  heightClassName?: string;
}

export const TrabzonGoogleMap: React.FC<TrabzonGoogleMapProps> = ({
  heightClassName = 'h-[320px]',
}) => {
  const { siteSettings, isDark } = useApp();
  const apiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined) || '';
  const queryAddress = encodeURIComponent(siteSettings.address);
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${queryAddress}`;
  const openMapUrl = `https://www.google.com/maps/search/?api=1&query=${queryAddress}`;

  if (!apiKey) {
    return (
      <div
        className={`relative w-full ${heightClassName} rounded-2xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container flex flex-col items-center justify-center p-6 text-center gap-3`}
      >
        <span className="w-12 h-12 rounded-xl bg-sky-50 dark:bg-primary/15 border border-sky-200 dark:border-primary/35 flex items-center justify-center text-primary">
          <MapPin className="w-6 h-6" />
        </span>
        <div>
          <p className="font-headline text-title-md text-brand-navy dark:text-dark-on-surface">
            Trabzon Baskı Merkezi — Ortahisar
          </p>
          <p className="text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            {siteSettings.address}
          </p>
        </div>
        <a
          href={directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-on-primary text-label-sm font-semibold hover:bg-industrial-orange-hover transition-colors"
        >
          <Navigation className="w-4 h-4" />
          <span>Google Haritalar&apos;da Aç</span>
        </a>
      </div>
    );
  }

  return (
    <div className="showcase-card relative overflow-hidden rounded-2xl bg-white dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant hover:border-primary">
      <div className={`relative w-full ${heightClassName}`}>
        <APIProvider apiKey={apiKey} language="tr" region="TR" libraries={['marker']}>
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={DEFAULT_SHOP_POSITION}
            defaultZoom={15}
            gestureHandling="cooperative"
            colorScheme={isDark ? 'DARK' : 'LIGHT'}
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            className="w-full h-full"
            style={{ width: '100%', height: '100%' }}
          >
            <ShopLocationMarker
              address={siteSettings.address}
              phone={siteSettings.phone}
              workingHours={siteSettings.workingHours}
              directionsUrl={directionsUrl}
            />
          </GoogleMap>
        </APIProvider>
      </div>

      {/* Clean Corporate Location Footer Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-white dark:bg-dark-surface-container border-t border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-primary/15 border border-sky-200 dark:border-primary/35 flex items-center justify-center text-primary shrink-0">
            <MapPin className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p className="text-label-sm font-semibold text-brand-navy dark:text-dark-on-surface truncate">
              Trabzon Merkez Atölye
            </p>
            <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
              {siteSettings.address}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href={openMapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant dark:border-dark-outline-variant text-brand-navy dark:text-dark-on-surface hover:border-primary hover:text-primary text-label-sm font-medium transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>Büyük Harita</span>
          </a>
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-on-primary hover:bg-industrial-orange-hover text-label-sm font-semibold transition-colors shadow-sm shadow-primary/20"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Yol Tarifi</span>
          </a>
        </div>
      </div>
    </div>
  );
};
