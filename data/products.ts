import { ProductRecommendation } from "../types";

// This acts as your database. In a real app, this would come from a backend API.
export interface ProductInventoryItem {
  id: string;
  name: string;
  brand: string;
  type: string;
  tags: string[]; // e.g., 'oily', 'acne', 'sensitive', 'dry', 'anti-aging'
  affiliateLink: string;
  isSponsored: boolean;
  priceEstimate: string;
}

export const PRODUCT_INVENTORY: ProductInventoryItem[] = [
  {
    id: "p1",
    name: "Effaclar Purifying Foaming Gel",
    brand: "La Roche-Posay",
    type: "Cleanser",
    tags: ["oily", "acne", "sensitive"],
    affiliateLink: "https://www.laroche-posay.us/effaclar-example-affiliate",
    isSponsored: true,
    priceEstimate: "$22.00"
  },
  {
    id: "p2",
    name: "Hydro Boost Water Gel",
    brand: "Neutrogena",
    type: "Moisturizer",
    tags: ["dry", "normal", "hydration"],
    affiliateLink: "https://www.neutrogena.com/hydro-boost-affiliate",
    isSponsored: false,
    priceEstimate: "$19.00"
  },
  {
    id: "p3",
    name: "Salicylic Acid 2% Solution",
    brand: "The Ordinary",
    type: "Serum",
    tags: ["acne", "oily", "texture", "pimples"],
    affiliateLink: "https://theordinary.com/salicylic-affiliate",
    isSponsored: false,
    priceEstimate: "$6.50"
  },
  {
    id: "p4",
    name: "UV Clear Broad-Spectrum SPF 46",
    brand: "EltaMD",
    type: "Sunscreen",
    tags: ["sensitive", "acne", "redness", "sun protection"],
    affiliateLink: "https://eltamd.com/sunscreen-affiliate",
    isSponsored: true,
    priceEstimate: "$39.00"
  },
  {
    id: "p5",
    name: "CeraVe Moisturizing Cream",
    brand: "CeraVe",
    type: "Moisturizer",
    tags: ["dry", "sensitive", "eczema"],
    affiliateLink: "https://cerave.com/cream-affiliate",
    isSponsored: false,
    priceEstimate: "$16.00"
  },
  {
    id: "p6",
    name: "Retinol Correxion Deep Wrinkle Serum",
    brand: "RoC",
    type: "Serum",
    tags: ["aging", "fine lines", "wrinkles"],
    affiliateLink: "https://rocskincare.com/retinol-affiliate",
    isSponsored: true,
    priceEstimate: "$24.00"
  },
  {
    id: "p7",
    name: "Daily Microfoliant",
    brand: "Dermalogica",
    type: "Exfoliator",
    tags: ["texture", "dullness", "roughness"],
    affiliateLink: "https://dermalogica.com/microfoliant-affiliate",
    isSponsored: false,
    priceEstimate: "$64.00"
  },
  {
    id: "p8",
    name: "Cicapair Tiger Grass Color Correcting Treatment",
    brand: "Dr. Jart+",
    type: "Treatment",
    tags: ["redness", "sensitive", "inflammation"],
    affiliateLink: "https://drjart.com/cica-affiliate",
    isSponsored: false,
    priceEstimate: "$52.00"
  }
];