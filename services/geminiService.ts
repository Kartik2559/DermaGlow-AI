
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AnalysisResult, UserData } from "../types";
import { PRODUCT_INVENTORY } from "../data/products";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Define the schema for the structured JSON response
const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    imageQuality: {
      type: Type.OBJECT,
      properties: {
        isGoodQuality: { type: Type.BOOLEAN, description: "True if image is clear, well-lit, and face is visible. False if blurry, too dark, or no face." },
        rejectionReason: { type: Type.STRING, description: "If false, explain why (e.g., 'Lighting is too poor', 'Image is blurry')." },
      },
      required: ["isGoodQuality"],
    },
    medicalAlert: {
      type: Type.OBJECT,
      properties: {
        found: { type: Type.BOOLEAN, description: "True if potential severe medical issues (suspicious moles, lesions, severe cysts) are detected." },
        description: { type: Type.STRING, description: "Description of the medical concern requiring doctor attention." },
      },
      required: ["found"],
    },
    detectedGender: { type: Type.STRING, enum: ["Male", "Female", "Unknown"], description: "The gender detected visually from the image." },
    genderConfidence: { type: Type.NUMBER, description: "Confidence score of gender detection (0.0 to 1.0)." },
    skinProfile: {
      type: Type.OBJECT,
      properties: {
        detectedSkinType: { type: Type.STRING, description: "e.g., Oily, Dry, Combination, Normal" },
        tone: { type: Type.STRING, description: "Skin tone description" },
        textureDescription: { type: Type.STRING, description: "Description of skin texture (smooth, rough, etc.)" },
        hydrationLevel: { type: Type.STRING, description: "Estimated hydration level" },
      },
      required: ["detectedSkinType", "tone", "textureDescription", "hydrationLevel"],
    },
    issues: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          issue: { type: Type.STRING, description: "e.g., Acne, Fine Lines, Redness" },
          severity: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
          description: { type: Type.STRING, description: "Brief explanation of the issue" },
        },
        required: ["issue", "severity", "description"],
      },
    },
    overlayRegions: {
      type: Type.ARRAY,
      description: "List of anatomical regions to highlight. Map issues to entire zones (Forehead, Cheek, Chin) rather than small points.",
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING, description: "Region/Issue label (e.g. 'Forehead Acne', 'Cheek Redness')" },
          colorHex: { type: Type.STRING, description: "Hex color code for the overlay" },
          box_2d: {
            type: Type.ARRAY,
            items: { type: Type.NUMBER },
            description: "Bounding box [ymin, xmin, ymax, xmax] relative to the image size (0-1). Should cover the anatomical zone."
          }
        },
        required: ["label", "colorHex", "box_2d"]
      }
    },
    routine: {
      type: Type.OBJECT,
      properties: {
        morning: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              step: { type: Type.STRING },
              description: { type: Type.STRING },
              productType: { type: Type.STRING },
            },
            required: ["step", "description", "productType"],
          },
        },
        evening: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              step: { type: Type.STRING },
              description: { type: Type.STRING },
              productType: { type: Type.STRING },
            },
            required: ["step", "description", "productType"],
          },
        },
      },
      required: ["morning", "evening"],
    },
    naturalRemedies: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          ingredients: { type: Type.STRING },
          instructions: { type: Type.STRING },
        },
        required: ["title", "ingredients", "instructions"],
      },
    },
    products: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          productId: { type: Type.STRING, description: "The exact 'id' from the provided inventory list if a match is found. Otherwise null." },
          name: { type: Type.STRING },
          brand: { type: Type.STRING },
          type: { type: Type.STRING },
          reason: { type: Type.STRING },
          applicationInstructions: { type: Type.STRING },
          frequency: { type: Type.STRING },
        },
        required: ["name", "brand", "type", "reason", "applicationInstructions", "frequency"],
      },
    },
    summary: { type: Type.STRING },
  },
  required: ["imageQuality", "medicalAlert", "skinProfile", "issues", "overlayRegions", "routine", "naturalRemedies", "products", "summary", "detectedGender", "genderConfidence"],
};

export const analyzeSkinImage = async (base64Image: string, userData: UserData): Promise<AnalysisResult> => {
  try {
    const cleanBase64 = base64Image.split(',')[1] || base64Image;

    const inventoryContext = PRODUCT_INVENTORY.map(p => 
      `ID: ${p.id}, Name: ${p.name}, Brand: ${p.brand}, Type: ${p.type}, Tags: ${p.tags.join(', ')}, Sponsored: ${p.isSponsored}`
    ).join('\n');

    const prompt = `
      Act as a professional dermatologist and computer vision expert.
      
      STEP 1: QUALITY & GENDER CHECK
      - Is the lighting sufficient? Is the face clear?
      - Detect the biological gender from the face features and provide a confidence score (0.0 - 1.0).
      - If quality is bad, set 'imageQuality.isGoodQuality' to FALSE.

      STEP 2: MEDICAL SAFETY CHECK
      - Scan for lesions, irregular moles, or cysts. Set 'medicalAlert.found' to TRUE if serious.

      STEP 3: DETAILED ANALYSIS (Only if Quality is Good)
      Analyze the skin issues.
      IMPORTANT: For visualization, do NOT mark tiny individual spots. Instead, map the ENTIRE ANATOMICAL REGION (Zone) where the issue is present, similar to a Face Mapping diagram.
      
      Regions to map if issues exist:
      - Forehead Zone (Gold #FFD700) -> for wrinkles/lines
      - T-Zone / Nose (Orange #FFA500) -> for oiliness/blackheads
      - Cheeks (Red #FF0000 or Pink #FF69B4) -> for acne, redness, rosacea
      - Chin / Jawline (Blue #00FFFF) -> for hormonal acne
      - Under Eyes (Purple #800080) -> for dark circles/bags

      Return 'overlayRegions' with bounding boxes covering these BROAD zones, not just pixels.

      User Details: Age ${userData.age}, Gender ${userData.gender}, Self-Reported Skin Type: ${userData.skinType}.
      
      Recommend products from this INVENTORY if suitable:
      ${inventoryContext}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: cleanBase64,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: analysisSchema,
        temperature: 0.4, 
      },
    });

    if (response.text) {
      const result = JSON.parse(response.text) as AnalysisResult;

      // Handle bad quality images by returning just the quality flag part or throwing a specific error
      if (!result.imageQuality.isGoodQuality) {
        return result; 
      }
      
      const enrichedProducts = result.products.map(p => {
        if (p.productId) {
          const dbProduct = PRODUCT_INVENTORY.find(item => item.id === p.productId);
          if (dbProduct) {
            return {
              ...p,
              name: dbProduct.name,
              brand: dbProduct.brand,
              priceEstimate: dbProduct.priceEstimate,
              isSponsored: dbProduct.isSponsored,
              affiliateLink: dbProduct.affiliateLink
            };
          }
        }
        return {
          ...p,
          priceEstimate: p.priceEstimate || "Varies",
          isSponsored: false,
          affiliateLink: `https://www.google.com/search?q=${encodeURIComponent(p.brand + ' ' + p.name)}`
        };
      });

      return {
        ...result,
        products: enrichedProducts
      };

    } else {
      throw new Error("No response from AI");
    }
  } catch (error) {
    console.error("Error analyzing skin:", error);
    throw error;
  }
};
