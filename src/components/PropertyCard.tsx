import { ChevronRight, MapPin } from 'lucide-react';
import { formatINR, startingPrice, type Property } from '../data/nestlife';
import { ResilientImage } from './ResilientImage';

/** App Store-style residence card. */
export function PropertyCard({ property }: { property: Property }) {
  const price = startingPrice(property);
  return (
    <a
      href={`/${property.slug}`}
      className="group mac-panel overflow-hidden flex flex-col transition-transform duration-300 hover:-translate-y-0.5"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-black/5">
        <ResilientImage
          src={property.cardImage}
          alt={property.name}
          sizes="(min-width:768px) 540px, 100vw"
          priority
          className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/55 to-transparent" />
        <div className="absolute left-4 bottom-3 right-4 text-white">
          <p className="text-[12px] font-semibold uppercase tracking-wide text-white/80">{property.audience}</p>
          <h3 className="text-[22px] font-semibold leading-tight">{property.name}</h3>
        </div>
      </div>
      <div className="flex items-center gap-3 px-4 py-3">
        <div className="flex-1 min-w-0">
          <p className="flex items-center gap-1 text-[13px] text-ink-2 dark:text-[#aeaeb2]">
            <MapPin className="w-3.5 h-3.5" /> {property.locality}, Hyderabad
          </p>
          <p className="text-[13px] text-ink-3 mt-0.5">
            {property.occupancies.map((o) => o.label.replace(' Occupancy', '')).join(' · ')}
          </p>
        </div>
        <div className="text-right">
          <p className="text-[11px] text-ink-3">from</p>
          <p className="text-[17px] font-semibold leading-tight">
            {formatINR(price)}
            <span className="text-[12px] font-normal text-ink-3">/mo</span>
          </p>
        </div>
        <ChevronRight className="w-5 h-5 text-ink-3 group-hover:text-ink dark:group-hover:text-white" />
      </div>
    </a>
  );
}
