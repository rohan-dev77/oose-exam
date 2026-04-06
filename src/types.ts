export interface Coordinates {
  lat: number;
  lng: number;
}

export interface IndoorFeature {
  name: string;
  type: 'ramp' | 'lift' | 'washroom' | 'entrance' | 'path';
  coordinates: { x: number; y: number };
}

export interface Place {
  id: string;
  name: string;
  address: string;
  category: string;
  coordinates: Coordinates;
  accessibilityFeatures: string[];
  indoorFeatures?: IndoorFeature[];
  rating?: number;
}

export interface Feedback {
  id: string;
  placeId: string;
  userId: string;
  userName?: string;
  rating: number;
  comment: string;
  timestamp: any;
}

export interface Issue {
  id: string;
  placeId: string;
  userId: string;
  description: string;
  status: 'open' | 'resolved';
  timestamp: any;
}

export type DisabilityType = 'visual' | 'wheelchair' | 'hearing' | 'none';
