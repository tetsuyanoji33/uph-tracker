export interface MeasurementRecord {
  id: string;
  taskName: string;
  quantity: number;
  workers: number;
  startedAt: string;
  endedAt: string;
  elapsedSec: number;
  uphPerPerson: number;
  throughputPerHour: number;
  avgOrderQuantity: number | null;
  ordersPerHour: number | null;
  memo: string;
  createdAt: string;
}
