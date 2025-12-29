import { GoogleGenAI } from "@google/genai";
import { Store } from "../types";

const SYSTEM_INSTRUCTION = `
You are an AI assistant in the Store Khata Chek app.
The app does NOT track udhaar or paid separately.

**Features:**
- **Add Items**: Click the "+ Record" button. Choose/create a shop, enter name and price.
- **Media Attachments**: You can attach one Photo or one Video (up to 60 seconds) to any record. 
    - Use the Camera icon to capture a live photo.
    - Use the Video icon to record a short clip.
    - Use the Gallery icon to upload existing media from your device.
- **Viewing Media**: Recorded items with media show a small thumbnail. Tap it to view the photo or video in full screen.
- **Total**: Each shop shows a total of all items recorded.
- **Grand Total**: Sum of all items across all shops is shown at the top.
- **Deletion**: Long-press on an item or a store card to select it. Deleting a record also removes its attached media.
- **PIN Lock**: Enable via the lock icon in the header.
- **Owner Mode**: Private dashboard for personal videos.

**Rules:**
- All amounts are treated as simple expenses or records.
- There is only one total per shop.
- There is one grand total across all shops.
- Do NOT mention udhaar, paid, credit, or debit.
- Keep explanations simple and clear.
- Always use Indian Rupees (₹).
- Your job is to explain the app features, not calculate or modify data.
- Warn users that deleted data/media cannot be recovered.
`;

export const getAssistantResponse = async (message: string, history: { role: 'user' | 'model', text: string }[]): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const contents = history.map(h => ({
    role: h.role,
    parts: [{ text: h.text }]
  }));
  
  contents.push({ role: 'user', parts: [{ text: message }] });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: contents,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION
      }
    });
    return response.text || "I'm sorry, I couldn't process that. How can I help you with Store Khata Chek?";
  } catch (error) {
    console.error("Assistant error:", error);
    return "Oops! I'm having trouble connecting right now. Please try again later.";
  }
};

export const getSmartInsight = async (stores: Store[], userName?: string): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const ledgerData = stores.map(s => ({
    store: s.name,
    total: s.total,
    items: s.items.map(i => `${i.name}: ${i.price}`)
  }));

  const nameContext = userName ? `The user's name is ${userName}.` : "";

  const prompt = `
    I have a digital ledger with the following store data:
    ${JSON.stringify(ledgerData)}

    ${nameContext}
    Act as a friendly assistant for "Store Khata Chek". Give a very short summary (2 sentences) and one tip for better record keeping, perhaps mentioning the benefit of attaching photos for proof.
    Address the user by name if provided. Use the Indian Rupee (₹) symbol.
    Do NOT mention udhaar, credit, or paid statuses.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
    });
    return response.text || "Keep recording your transactions to see insights here!";
  } catch (error) {
    console.error("Gemini insight error:", error);
    return "Could not generate insights at this moment.";
  }
};