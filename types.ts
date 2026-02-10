
export type NodeType = 'building' | 'junction' | 'facility' | 'lab' | 'office' | 'entry';

export interface CampusNode {
  id: string;
  name: string;
  type: NodeType;
  lat: number;
  lng: number;
  description?: string; // Detailed description of the location
  floor?: number;
  buildingId?: string;
  svgX?: number; // For indoor SVG mapping
  svgY?: number; // For indoor SVG mapping
  panoramaUrl?: string; // URL for 360-degree virtual tour image
}

export interface CampusEdge {
  from: string;
  to: string;
  distance: number; // in meters (weight for Dijkstra)
  type: 'outdoor' | 'indoor' | 'stair' | 'elevator';
}

export interface NavigationPath {
  nodes: CampusNode[];
  edges: CampusEdge[];
  totalDistance: number;
  instructions: string[];
}

export interface CampusData {
  nodes: CampusNode[];
  edges: CampusEdge[];
}
