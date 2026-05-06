import Groq from "groq-sdk";
import { NextRequest, NextResponse } from "next/server";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();

    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: messages,
    });

    const reply = response.choices[0].message.content;
    return NextResponse.json({ reply });

  } catch (error) {
    console.error("Groq error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}