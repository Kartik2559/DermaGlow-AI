# DermaGlow AI ✨

**Discover your Perfect Skin with Advanced AI Analysis**

DermaGlow AI is a sophisticated web application that leverages Google's Gemini API to provide real-time, professional-grade skin analysis. By capturing a simple photo, users receive a comprehensive dermatological report, personalized skincare routines, and curated product recommendations.

---

## 🎯 Purpose

The primary purpose of DermaGlow AI is to democratize access to personalized skincare advice. It bridges the gap between generic skincare knowledge and professional dermatological consultations, offering users instant insights into their unique skin profile without the need for an immediate appointment.

## 👥 Target Audience

*   **Skincare Enthusiasts**: People looking to optimize their routine with data-driven insights.
*   **Beginners**: Individuals confused by the vast market of cosmetic products who need a starting point.
*   **Affiliate Marketers & Brands**: The platform supports a business model for product placement and sponsored recommendations.
*   **Dermatology Clinics**: Can be adapted as a pre-screening tool for patient intake.

## 🧩 What Issue Does It Resolve?

1.  **Confusion & Misinformation**: Most people guess their skin type (Oily vs. Dry). DermaGlow uses computer vision to scientifically estimate skin attributes.
2.  **Product Overload**: With thousands of products on the market, users often buy things that cause breakouts. This app recommends products specific to detected issues (e.g., "Salicylic Acid" for "Oily T-Zone").
3.  **Early Detection**: While not a doctor, the app provides a "Medical Alert" safety net, flagging suspicious lesions or cysts that require professional medical attention.

## 🚀 Key Features

*   **AI-Powered Face Mapping**: Uses Google Gemini 2.5 Flash to detect skin issues (Acne, Wrinkles, Redness) and maps them to specific anatomical zones (Forehead, Cheeks, Chin) using organic visual heatmaps.
*   **Smart Quality Control**: Automatically rejects blurry or poorly lit images to ensure analysis accuracy.
*   **Gender & Biometric Validation**: Cross-references user input with AI detection to ensure the correct physiological profile is analyzed.
*   **Affiliate & Sponsored Engine**: A built-in product inventory system that prioritizes sponsored items and generates affiliate links for monetization.
*   **Holistic Health**: Provides not just cosmetic products, but also natural home remedies and lifestyle advice.
*   **Privacy First**: Data is transient. If a user does not consent to data collection, all images and personal details are wiped instantly upon reset.

## ⚙️ How It Works

1.  **Profile Creation**: The user inputs basic details (Name, Age, Gender, Contact) via a validated, high-visibility dark-mode form.
2.  **Image Capture**:
    *   The app accesses the device camera (Front/Back support).
    *   A "Vertical Oval" guide ensures the user positions their face correctly.
3.  **AI Analysis**:
    *   The image is encoded and sent to **Google Gemini API**.
    *   The model performs a multi-step analysis: Quality Check -> Safety Check -> Cosmetic Analysis.
    *   It returns structured JSON data including 2D coordinates for skin issues.
4.  **Visualization & Report**:
    *   The app draws "Zone Overlays" (blurred ellipses) on the user's face to highlight problem areas.
    *   A detailed report is generated listing specific issues (e.g., "Dehydration on Cheeks").
5.  **Recommendation**:
    *   A morning/evening routine is generated.
    *   Products are matched from the internal inventory based on tags (e.g., matching "Dry" skin to a "Hydrating" moisturizer).

## 🛠️ Tech Stack

*   **Frontend**: React (v19), TypeScript
*   **Styling**: Tailwind CSS
*   **AI Engine**: Google Gemini API (@google/genai SDK)
*   **Icons**: Lucide React
*   **Build Tool**: Vite (implied environment)

## ⚠️ Disclaimer

**DermaGlow AI is not a medical device.**
The analysis provided is for cosmetic and informational purposes only. It does not constitute a medical diagnosis. Users are explicitly warned about allergies and advised to consult a certified dermatologist for severe conditions, persistent issues, or suspicious moles.

---

### Setup Instructions

1.  Clone the repository.
2.  Install dependencies: `npm install`
3.  Set your API Key:
    *   Create a `.env` file or export the variable `API_KEY` with your Google Gemini API key.
4.  Run the app: `npm run dev`
