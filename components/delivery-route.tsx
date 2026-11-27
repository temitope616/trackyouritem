import { Building2, Home, PackageCheck, Warehouse } from "lucide-react";
import { DeliveryTruck } from "@/components/delivery-truck";

const STOPS = [
  { title: "Picked up", detail: "Scanned at the sender’s location", icon: PackageCheck },
  { title: "Sort facility", detail: "Routed through our network", icon: Warehouse },
  { title: "Local depot", detail: "Loaded for final delivery", icon: Building2 },
  { title: "Delivered", detail: "Dropped off at the address", icon: Home },
];

/** Decorative explainer: a truck drives the four legs of a delivery, looping. */
export function DeliveryRoute() {
  return (
    <section className="route-section" aria-labelledby="route-title">
      <div className="container">
        <div className="route-head">
          <h2 id="route-title">How your package moves</h2>
          <p>Every package is scanned at each step, and each scan appears in its tracking history.</p>
        </div>
        <div className="route-track">
          <div className="route-road" aria-hidden="true">
            <div className="route-lane" />
            <div className="route-truck"><DeliveryTruck moving /></div>
          </div>
          <ol className="route-stops">
            {STOPS.map(({ title, detail, icon: Icon }) => (
              <li key={title}>
                <span className="route-stop-icon"><Icon size={18} /></span>
                <strong>{title}</strong>
                <span>{detail}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
