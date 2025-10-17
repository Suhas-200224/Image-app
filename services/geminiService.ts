import { GoogleGenAI, Modality } from "@google/genai";

const fileToGenerativePart = (mimeType: string, data: string) => {
  return {
    inlineData: {
      mimeType,
      data,
    },
  };
};

export const generateReunificationImage = async (
  childPhoto: { mimeType: string, data: string },
  adultPhoto: { mimeType: string, data: string }
): Promise<string> => {
    
  if (!process.env.API_KEY) {
      throw new Error("API key is not configured. Please set the API_KEY environment variable.");
  }
  
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const childImagePart = fileToGenerativePart(childPhoto.mimeType, childPhoto.data);
  const adultImagePart = fileToGenerativePart(adultPhoto.mimeType, adultPhoto.data);

  const prompt = `Create a single, new, hyper-realistic 4K photo based on the two images provided.
  Image 1 is a child. Image 2 is an adult.
  The final image must depict the adult from Image 2 giving a warm, loving, and authentic hug to the child from Image 1.
  Crucially, this should feel like a genuine, emotive moment of connection, as if a person is reuniting with their younger self across time.
  Pay close attention to details like skin texture, lighting, and shadows to ensure maximum realism.
  The original backgrounds must be completely replaced with a seamless, smooth, off-white studio background that is subtly lit with soft, natural light to enhance the emotional tone of the scene.
  The composition should be heartwarming and artistically beautiful.`;
  
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [
            childImagePart,
            adultImagePart,
            { text: prompt },
          ],
        },
        config: {
            responseModalities: [Modality.IMAGE],
        },
      });

    if (response.candidates && response.candidates[0].content.parts[0].inlineData) {
        return response.candidates[0].content.parts[0].inlineData.data;
    } else {
        throw new Error("The AI did not return a valid image. The response might have been blocked.");
    }

  } catch (error) {
    console.error("Gemini API call failed:", error);
    throw new Error("Failed to generate image. Please try again with different photos or check the console for more details.");
  }
};