
export type IdentificationStatus =
  | "identified"
  | "uncertain"
  | "unknown";

export interface WatchAttribute<T> {
  value: T | null;
  confidence: number;
  evidence: string;
  status: IdentificationStatus;
}

export interface Watch {
  brand: WatchAttribute<string>;
  model: WatchAttribute<string>;
  reference: WatchAttribute<string>;
  estimatedYear: WatchAttribute<string>;
  movement: WatchAttribute<string>;
  caseMaterial: WatchAttribute<string>;
  caseDiameter: WatchAttribute<string>;
}
