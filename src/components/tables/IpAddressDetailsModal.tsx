import React, { useEffect, useState } from 'react';
import { Activity, Globe2, MapPin, Network, ShieldAlert, X, Copy, ExternalLink, Loader2 } from 'lucide-react';

type IpDetails = {
  ip?: string;
  success?: boolean;
  message?: string;
  type?: string;
  continent?: string;
  continent_code?: string;
  country?: string;
  country_code?: string;
  region?: string;
  region_code?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  is_eu?: boolean;
  postal?: string;
  calling_code?: string;
  capital?: string;
  borders?: string;
  flag?: { img?: string; emoji?: string; emoji_unicode?: string };
  connection?: { asn?: number; org?: string; isp?: string; domain?: string };
  timezone?: { id?: string; abbr?: string; is_dst?: boolean; offset?: number; utc?: string };
  security?: { anonymous?: boolean; proxy?: boolean; vpn?: boolean; tor?: boolean; hosting?: boolean };
};

function isPublicAddress(ip: string): boolean {
  const value = ip.trim().toLowerCase();
  if (!value || value === 'unknown' || value === '—') return false;
  if (value.includes(':')) {
    if (value === '::1' || value === '::' || value.startsWith('fe80:') ||
        value.startsWith('fc') || value.startsWith('fd') || value.startsWith('ff') ||
        value.startsWith('2001:db8:')) return false;
    return true;
  }
  const parts = value.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) return false;
  const [a, b] = parts;
  return !(a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) || (a === 192 && b === 0) ||
    (a === 198 && (b === 18 || b === 19)));
}

const InfoRow: React.FC<{ label: string; value?: string | number | boolean | null }> = ({ label, value }) => (
  <div className="flex items-start justify-between gap-4 py-2 border-b border-neutral-100 last:border-0">
    <dt className="text-xs text-neutral-500">{label}</dt>
    <dd className="text-xs font-medium text-neutral-900 text-right break-all">{value === undefined || value === null || value === '' ? 'Not available' : String(value)}</dd>
  </div>
);

export const IpAddressDetailsModal: React.FC<{ ip: string; onClose: () => void }> = ({ ip, onClose }) => {
  const [details, setDetails] = useState<IpDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isPublicAddress(ip)) {
      setError('This is a private, reserved, or invalid IP address. Public IP intelligence lookup is not available for it.');
      return;
    }
    const controller = new AbortController();
    setLoading(true);
    setError('');
    fetch(`https://ipwho.is/${encodeURIComponent(ip)}?security=1`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Lookup service returned HTTP ${response.status}`);
        return response.json();
      })
      .then((data: IpDetails) => {
        if (data.success === false) throw new Error(data.message || 'The IP lookup service could not find this address.');
        setDetails(data);
      })
      .catch((err: Error) => {
        if (err.name !== 'AbortError') setError(err.message || 'Unable to retrieve IP information.');
      })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [ip]);

  const copyIp = async () => {
    try { await navigator.clipboard.writeText(ip); } catch { /* Clipboard may be unavailable in insecure contexts. */ }
  };
  const location = [details?.city, details?.region, details?.country].filter(Boolean).join(', ');

  return (
    <div className="fixed inset-0 z-[100] bg-black/50 flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-labelledby="ip-details-title" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-start justify-between gap-4 p-5 border-b border-neutral-200">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-neutral-500 text-xs font-semibold uppercase tracking-wide"><Globe2 className="w-4 h-4" /> IP intelligence</div>
            <h2 id="ip-details-title" className="text-lg font-bold text-neutral-900 mt-1 break-all">{ip}</h2>
            <a href="https://www.cloudflare.com/learning/network-layer/what-is-a-public-ip-address/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-blue-700 hover:underline mt-1">What is a public IP address? <ExternalLink className="w-3 h-3" /></a>
            {location && <p className="text-xs text-neutral-500 mt-1">{details?.flag?.emoji} {location}</p>}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={copyIp} title="Copy IP address" className="p-2 rounded-lg border border-neutral-200 hover:bg-neutral-50"><Copy className="w-4 h-4" /></button>
            <button type="button" onClick={onClose} aria-label="Close IP details" className="p-2 rounded-lg border border-neutral-200 hover:bg-neutral-50"><X className="w-4 h-4" /></button>
          </div>
        </div>
        <div className="overflow-y-auto p-5 space-y-5">
          {loading && <div className="flex items-center gap-2 text-sm text-neutral-500"><Loader2 className="w-4 h-4 animate-spin" /> Looking up public IP information…</div>}
          {error && <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">{error}</div>}
          {details && <>
            <section>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-neutral-900 mb-2"><MapPin className="w-4 h-4" /> Geographic information</h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                <InfoRow label="IP version" value={details.type} />
                <InfoRow label="Country" value={`${details.country || ''}${details.country_code ? ` (${details.country_code})` : ''}`} />
                <InfoRow label="Continent" value={`${details.continent || ''}${details.continent_code ? ` (${details.continent_code})` : ''}`} />
                <InfoRow label="Region / State" value={`${details.region || ''}${details.region_code ? ` (${details.region_code})` : ''}`} />
                <InfoRow label="City" value={details.city} />
                <InfoRow label="Postal code" value={details.postal} />
                <InfoRow label="Latitude" value={details.latitude} />
                <InfoRow label="Longitude" value={details.longitude} />
                <InfoRow label="Country capital" value={details.capital} />
                <InfoRow label="EU member" value={details.is_eu} />
              </dl>
              {typeof details.latitude === 'number' && typeof details.longitude === 'number' && (
                <a className="inline-flex items-center gap-1 text-xs text-blue-700 hover:underline mt-2" href={`https://www.google.com/maps?q=${details.latitude},${details.longitude}`} target="_blank" rel="noreferrer">View approximate location on map <ExternalLink className="w-3 h-3" /></a>
              )}
            </section>
            <section>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-neutral-900 mb-2"><Network className="w-4 h-4" /> Network and provider</h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                <InfoRow label="ASN" value={details.connection?.asn} />
                <InfoRow label="Organization" value={details.connection?.org} />
                <InfoRow label="Internet provider (ISP)" value={details.connection?.isp} />
                <InfoRow label="Provider domain" value={details.connection?.domain} />
              </dl>
            </section>
            <section>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-neutral-900 mb-2"><Activity className="w-4 h-4" /> Time zone</h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                <InfoRow label="Time zone" value={details.timezone?.id} />
                <InfoRow label="Abbreviation" value={details.timezone?.abbr} />
                <InfoRow label="UTC offset" value={details.timezone?.utc} />
                <InfoRow label="Daylight saving time" value={details.timezone?.is_dst} />
              </dl>
            </section>
            <section>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-neutral-900 mb-2"><ShieldAlert className="w-4 h-4" /> Security signals</h3>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                <InfoRow label="VPN detected" value={details.security?.vpn} />
                <InfoRow label="Proxy detected" value={details.security?.proxy} />
                <InfoRow label="Tor detected" value={details.security?.tor} />
                <InfoRow label="Hosting / datacenter" value={details.security?.hosting} />
                <InfoRow label="Anonymous network" value={details.security?.anonymous} />
              </dl>
            </section>
            <p className="text-[11px] leading-relaxed text-neutral-400">IP geolocation and security classifications are estimates from a third-party lookup provider, not verified identity or exact physical location. The lookup sends this IP address to ipwho.is. VPN, proxy, and hosting detection may be incomplete.</p>
          </>}
        </div>
        <div className="p-4 border-t border-neutral-200 flex items-center justify-between gap-3">
          <span className="text-[11px] text-neutral-400">Source: ipwho.is</span>
          <button type="button" onClick={onClose} className="px-4 py-2 text-xs font-semibold rounded-lg bg-neutral-900 text-white hover:bg-neutral-700">Close</button>
        </div>
      </div>
    </div>
  );
};
