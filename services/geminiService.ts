
import { GoogleGenAI, Type } from "@google/genai";
import { Timetable, LabRequest, DaySchedule } from "../types";
import { MOCK_LAB_SCHEDULE_PROMPT } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function matchLabRequest(
  request: LabRequest,
  allTimetables: Timetable[]
) {
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const currentTime = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' });

  const prompt = `
    Context: St. Martin's Engineering College (SMEC) - ECE Department.
    Student ${request.requesterName} (Section ${request.requesterSection}) is looking for: "${request.requirement}".
    Preference: The requester specifically wants to borrow from students of gender: ${request.targetGender}.
    
    Current Status:
    Today is ${today}, Current Time is ${currentTime}.

    Lab Knowledge Base:
    ${MOCK_LAB_SCHEDULE_PROMPT}

    Current Timetables Data for all sections:
    ${JSON.stringify(allTimetables)}

    Task:
    1. Identify which sections are currently in a regular class or free (not in a lab).
    2. Since the user prefers to borrow from "${request.targetGender}", tailor your recommendation. 
    3. If "${request.targetGender}" is "All", consider everyone.
    4. Provide a friendly, helpful recommendation on who to contact.

    Return a JSON response:
    {
      "recommendation": "Short summary",
      "eligibleSections": ["A", "B"],
      "reasoning": "Reason explaining availability and how it matches gender preference"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendation: { type: Type.STRING },
            eligibleSections: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            reasoning: { type: Type.STRING }
          },
          required: ["recommendation", "eligibleSections", "reasoning"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("AI matching failed", error);
    return {
      recommendation: "Checking all sections...",
      eligibleSections: [],
      reasoning: "AI service busy."
    };
  }
}

export async function verifyIdCard(
  imageBase64: string,
  expectedName: string,
  expectedRoll: string
) {
  const prompt = `
    You are an ID verification expert for St. Martin's Engineering College (SMEC).
    Compare the provided ID card image with these expected details:
    Name: ${expectedName}
    Roll Number: ${expectedRoll}
    College: St. Martin's Engineering College (SMEC)

    Task:
    1. Verify if the college name "St. Martin's Engineering College" or "SMEC" is present.
    2. Verify if the name matches (allow for minor variations like middle initials).
    3. Verify if the roll number matches exactly.
    4. Determine if the ID card looks authentic for this institution.

    Return JSON:
    {
      "isVerified": boolean,
      "confidence": number (0-1),
      "errorMessage": "String if verification fails, empty otherwise",
      "extractedDetails": {
        "name": "string",
        "roll": "string",
        "college": "string"
      }
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        { text: prompt },
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: imageBase64.split(",")[1] || imageBase64,
          },
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isVerified: { type: Type.BOOLEAN },
            confidence: { type: Type.NUMBER },
            errorMessage: { type: Type.STRING },
            extractedDetails: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                roll: { type: Type.STRING },
                college: { type: Type.STRING }
              }
            }
          },
          required: ["isVerified", "confidence", "errorMessage"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("ID Verification Failed", error);
    throw new Error("AI could not process the image. Please try a clearer photo.");
  }
}

export async function scanTimetableImage(imageBase64: string): Promise<DaySchedule[]> {
  const prompt = `
    Extract the ECE timetable from this image. 
    There are 7 periods per day. 
    Monday to Saturday.
    Identify subjects and specifically mark which ones are Lab sessions.
    For labs, try to detect if it specifies White or Blue apron and the Lab Manual name.
    If some periods are empty, leave subject as "".
    
    Return JSON format: { "schedule": DaySchedule[] }
    Where DaySchedule matches the app interface:
    {
      "day": "Monday",
      "isLabDay": boolean,
      "classes": [
        { "subject": "string", "isLab": boolean, "apronType": "White"|"Blue"|null, "labManual": "string"|null },
        ...7 periods
      ]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        { text: prompt },
        {
          inlineData: {
            mimeType: "image/jpeg",
            data: imageBase64.split(",")[1] || imageBase64,
          },
        },
      ],
      config: {
        responseMimeType: "application/json",
      }
    });

    const data = JSON.parse(response.text);
    return data.schedule;
  } catch (error) {
    console.error("Timetable scanning failed", error);
    throw new Error("Could not read timetable image. Please try a clearer picture.");
  }
}
