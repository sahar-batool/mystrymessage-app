
import { GoogleGenAI } from '@google/genai';
import { NextResponse } from 'next/server';


const ai = new GoogleGenAI();

export async function POST(req: Request) {
  try {

     const prompt = `Create a list of three open-ended and engaging questions formatted as a single string. Each question should be separated by '||'. These questions are for an anonymous social messaging platform, 
     like Qooh.me, and should be suitable for a diverse audience. Avoid personal and sensitive topics, focusing
     instead on universal themes that encourage friendly interaction. For example, your 
     output should be structured like this:
     'What's a hobby you've recently started?||If you could have dinner
     with any historical figure, who would it be?||What's a simple thing that makes you happy?'. Ensure the questions are intriguing,
     foster curiosity, and contribute to a positive and welcoming conversational environment.`;

    

    
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite', 
      contents: prompt,
    });

    return NextResponse.json({
      success: true,
      text: response.text,
    });

  } catch (error) {
    console.error("Gemini error:", error);
    return NextResponse.json(
      { success: false, message: "Error generating content" },
      { status: 500 }
    );
  }
}