export type StorageNicMode = "none" | "1x400g" | "2x400g" | "2x200g";
export type ComputeProduct = "th5t" | "th5";

export interface ProjectInput {
  computeProduct: ComputeProduct;
  b300Servers: number;
  allFlashServers: number;
  hybridStorageServers: number;
  managementServers: number;
  storageNicMode: StorageNicMode;
}

export interface StorageMetrics {
  enabled: boolean;
  storageServerCount: number;
  equivalent400Ports: number;
  physical200Ports: number;
  leaf: number;
  spine: number;
  directLeafPair: boolean;
  portsPerLeaf: number;
}

export interface BomItem {
  network: string;
  sequence: number;
  productName: string;
  model: string;
  description: string;
  quantity: number;
  calculation: string;
}

export interface StorageNetworkResult {
  metrics: StorageMetrics;
  items: BomItem[];
  notes: string[];
}

export interface ManagementNetworkResult {
  items: BomItem[];
  notes: string[];
  summary: string[];
  metrics: Record<string, number>;
}
