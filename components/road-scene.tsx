import { DeliveryTruck } from "@/components/delivery-truck";

/** Decorative street scene: the background scrolls past a delivery truck driving on the road. */
export function RoadScene() {
  return (
    <div className="road-scene" aria-hidden="true">
      <div className="scene-layer scene-skyline" />
      <div className="scene-layer scene-lights" />
      <div className="scene-road">
        <div className="scene-lane" />
      </div>
      <div className="scene-truck">
        <DeliveryTruck moving />
      </div>
    </div>
  );
}
