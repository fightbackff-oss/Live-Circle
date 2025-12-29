import { GoogleGenAI } from "@google/genai";

// Initialize Gemini API Client
// process.env.API_KEY is guaranteed to be available by the environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface PlaceResult {
  title: string;
  uri: string;
}

export interface MapSearchResponse {
  text: string;
  places: PlaceResult[];
}

export const searchMapWithGemini = async (
  query: string, 
  userLocation: { lat: number; lng: number }
): Promise<MapSearchResponse> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: query,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: {
          retrievalConfig: {
            latLng: {
              latitude: userLocation.lat,
              longitude: userLocation.lng
            }
          }
        } as any
      },
    });

    const text = response.text || "No information found for this query.";
    const places: PlaceResult[] = [];

    // Extract grounding chunks for maps
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    for (const chunk of chunks) {
        // Check for Maps specific grounding
        const mapChunk = (chunk as any).maps;
        if (mapChunk) {
            // Using title and uri as per standard Maps grounding return
            if (mapChunk.title && mapChunk.uri) {
                places.push({ title: mapChunk.title, uri: mapChunk.uri });
            }
        }
        
        // Also check web chunks as a fallback or for mixed content
        const webChunk = (chunk as any).web;
        if (webChunk && webChunk.uri && webChunk.title) {
             places.push({ title: webChunk.title, uri: webChunk.uri });
        }
    }
    
    // Deduplicate places based on URI
    const uniquePlaces = places.filter((v,i,a) => a.findIndex(v2 => (v2.uri === v.uri)) === i);

    return { text, places: uniquePlaces };

  } catch (error) {
    console.error("Gemini Map Search Error:", error);
    return { 
        text: "I'm having trouble connecting to the map service right now. Please check your connection and try again.", 
        places: [] 
    };
  }
};