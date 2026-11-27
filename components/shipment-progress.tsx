import type { CSSProperties } from "react";
import { Check } from "lucide-react";
import { DeliveryTruck } from "@/components/delivery-truck";
import { STATUS_SLUG } from "@/lib/shipment-status";
import type { ShipmentStatus } from "@/lib/types";

const STEPS = ["Shipment received", "In transit", "Out for delivery", "Delivered"];
const STEP_INDEX: Record<ShipmentStatus, number> = {
  "In Transit": 1,
  "On Hold / Paused": 1,
  "Out for Delivery": 2,
  Delivered: 3,
};

export function ShipmentProgress({ status }: { status: ShipmentStatus }) {
  const current = STEP_INDEX[status];
  const delivered = status === "Delivered";
  const onHold = status === "On Hold / Paused";
  const moving = status === "In Transit" || status === "Out for Delivery";
  const position = `${current * 25 + 12.5}%`;

  return (
    <div className={`shipment-progress state-${STATUS_SLUG[status]}`}>
      <div className={`progress-road ${moving ? "is-moving" : ""}`} style={{ "--truck-pos": position } as CSSProperties}>
        <div className="progress-lane" />
        <div className="progress-travelled" />
        <div className="progress-truck">
          <DeliveryTruck moving={moving} hazards={onHold} />
        </div>
      </div>
      <ol className="progress-steps">
        {STEPS.map((label, index) => {
          const done = index < current || (delivered && index === current);
          const state = done ? "done" : index === current ? "current" : "";
          return (
            <li key={label} className={state} aria-current={index === current ? "step" : undefined}>
              <span className="step-dot">{done && <Check size={12} strokeWidth={3} />}</span>
              <span className="step-label">{index === current && onHold ? "On hold" : label}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
