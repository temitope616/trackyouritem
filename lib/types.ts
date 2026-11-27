export type ShipmentStatus =
  | "In Transit"
  | "Out for Delivery"
  | "On Hold / Paused"
  | "Delivered";

export type Checkpoint = {
  id: string;
  shipment_id: string;
  location: string;
  status_description: string;
  timestamp: string;
};

export type Shipment = {
  id: string;
  tracking_id: string;
  recipient_name: string;
  delivery_address: string;
  origin_address: string;
  status: ShipmentStatus;
  pause_reason: string | null;
  estimated_delivery: string | null;
  created_at: string;
  image_url: string | null;
  shipment_checkpoints: Checkpoint[];
};

export type TrackingUpdate = {
  shipment: Shipment;
  checkpoints: Checkpoint[];
};

export type SupportRequest = {
  id: string;
  name: string;
  email: string;
  tracking_id: string;
  message: string;
  created_at: string;
};
