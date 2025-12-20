
export enum Gender {
  Male = 'Male',
  Female = 'Female',
  NonBinary = 'Non-Binary',
  PreferNotToSay = 'Prefer not to say',
}

export interface UserData {
  name: string;
  email: string;
  contact: string;
  age: number | '';
  gender: Gender;
  skinType: string; // Self-perceived
  consent: boolean;
}

export interface ProductRecommendation {
  productId?: string;
  name: string;
  brand: string;
  type: string;
  reason: string;
  applicationInstructions: string;
  frequency: string;
  isSponsored: boolean;
  priceEstimate: string;
  affiliateLink?: string;
}

export interface SkinIssue {
  issue: string;
  severity: 'Low' | 'Medium' | 'High';
  description: string;
}

export interface RoutineStep {
  step: string;
  description: string;
  productType: string;
}

// New interface for the visual overlay
export interface RegionOfInterest {
  label: string;
  colorHex: string; // e.g., "#FF0000"
  box_2d: [number, number, number, number]; // [ymin, xmin, ymax, xmax] normalized 0-1
}

export interface AnalysisResult {
  // Quality Check
  imageQuality: {
    isGoodQuality: boolean;
    rejectionReason?: string; // e.g., "Too dark", "Blurry", "Face not visible"
  };
  
  // Medical Disclaimer Trigger
  medicalAlert?: {
    found: boolean;
    description?: string;
  };

  // Gender Validation
  detectedGender?: 'Male' | 'Female' | 'Unknown';
  genderConfidence?: number; // 0.0 to 1.0

  skinProfile: {
    detectedSkinType: string;
    tone: string;
    textureDescription: string;
    hydrationLevel: string;
  };
  
  issues: SkinIssue[];
  
  // Visualization Data
  overlayRegions: RegionOfInterest[];

  routine: {
    morning: RoutineStep[];
    evening: RoutineStep[];
  };
  naturalRemedies: {
    title: string;
    ingredients: string;
    instructions: string;
  }[];
  products: ProductRecommendation[];
  summary: string;
}

export type AppStep = 'welcome' | 'form' | 'camera' | 'analyzing' | 'results';
