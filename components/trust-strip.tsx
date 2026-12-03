import { CalendarCheck, Globe2, MapPin, Users } from "lucide-react";

const ITEMS = [
  { icon: CalendarCheck, label: "Since 2003" },
  { icon: MapPin, label: "Based in Dubai" },
  { icon: Globe2, label: "Global supplier network" },
  { icon: Users, label: "Retailers, distributors and commercial clients" },
];

export default function TrustStrip() {
  return (
    <section aria-label="Why Taj Alras" className="w-full border-y bg-card">
      <ul className="mx-auto max-w-5xl px-5 py-6 grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-4">
        {ITEMS.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-3 text-sm">
            <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
