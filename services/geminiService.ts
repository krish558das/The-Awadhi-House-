import { GoogleGenAI, Type } from "@google/genai";
import type { MenuCategory } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const menuSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      categoryName: {
        type: Type.STRING,
        description: "The name of the menu category (e.g., 'Appetizers', 'Main Courses')."
      },
      items: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: {
              type: Type.STRING,
              description: "The name of the menu item."
            },
            description: {
              type: Type.STRING,
              description: "A brief description of the menu item. If not available, this should be an empty string."
            },
            price: {
              type: Type.STRING,
              description: "The price of the item as a string (e.g., '$12.99', 'Market Price')."
            }
          },
          required: ['name', 'price', 'description']
        }
      }
    },
    required: ['categoryName', 'items']
  }
};


export const generateMenuFromPdf = async (pdfBase64: string): Promise<MenuCategory[]> => {
  const prompt = `
    Analyze the following restaurant menu from the provided PDF.
    Extract all menu items, including their name, a brief description if available, and price.
    Group the items into logical categories like 'Appetizers', 'Main Courses', 'Desserts', 'Drinks', etc.
    Return the result as a JSON object that adheres to the provided schema.
    If a description isn't present for an item, use an empty string for the description field.
    Ensure the prices are extracted exactly as they appear on the menu.
  `;

  const pdfPart = {
    inlineData: {
      mimeType: 'application/pdf',
      data: pdfBase64,
    },
  };

  const textPart = {
    text: prompt,
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [textPart, pdfPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: menuSchema,
      },
    });

    const jsonText = response.text.trim();
    let menuData = JSON.parse(jsonText) as MenuCategory[];
    
    // Basic validation to ensure we have the expected structure
    if (!Array.isArray(menuData) || menuData.some(cat => !cat.categoryName || !Array.isArray(cat.items))) {
        throw new Error("Parsed JSON does not match the expected menu structure.");
    }
    
    // Add unique IDs and image property to each item
    menuData = menuData.map(category => ({
        ...category,
        items: category.items.map((item, index) => ({
            ...item,
            id: `${category.categoryName.replace(/\s/g, '-')}-${item.name.replace(/\s/g, '-')}-${index}`,
            image: null,
        }))
    }));
    
    return menuData;
  } catch (error) {
    console.error("Error generating menu from PDF:", error);
    throw new Error("Failed to process the menu with the AI model.");
  }
};