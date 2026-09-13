import Link from "next/link";
import { getCityBySlug } from "@/data/cities";
import { getServiceById } from "@/data/services";
import type { Agency } from "@/data/types";

export function AgencyCard({ agency }: { agency: Agency }) {
  const city = getCityBySlug(agency.city);
  const visibleServices = agency.services.slice(0, 3)
    .map((serviceId) => getServiceById(serviceId)?.shortName)
    .filter((service): service is string => Boolean(service));

  return (
    <Link href={`/foretag/${agency.slug}`} className="agency-card" aria-label={`Visa profil för ${agency.name}`}>
      <div className="agency-banner" style={{ background: `linear-gradient(135deg, ${agency.logoAccent}35, #e8f1fc 54%, #f8ddb2)` }}>
        <span className="agency-monogram" style={{ color: agency.logoAccent }}>{agency.logoInitials}</span>
      </div>
      <div className="agency-body">
        <div className="agency-badges">
          {agency.isVerified && <span className="badge">✓ Verifierad</span>}
          {agency.isCertified && <span className="badge soft">Auktoriserad</span>}
        </div>
        <h3>{agency.name}</h3>
        <p className="agency-location">{city?.name ?? agency.city} · {agency.priceFrom.toLocaleString("sv-SE")} kr/mån från</p>
        <p className="agency-description">{agency.description}</p>
        <div className="agency-services">
          {visibleServices.map((service) => <span key={service}>{service}</span>)}
        </div>
        <div className="agency-card-footer">
          <span>★ {agency.rating.toFixed(1)} ({agency.reviewCount})</span>
          <span>Visa profil →</span>
        </div>
      </div>
    </Link>
  );
}
