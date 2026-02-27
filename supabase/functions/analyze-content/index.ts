import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const { content, type, bloomAnalysis, questions, answers } = await req.json();

    let systemPrompt = "";
    let userPrompt = "";

    if (type === "bloom") {
      systemPrompt = `You are an expert educational content analyst specializing in Bloom's Taxonomy. Analyze the given study content and provide a detailed breakdown for each of the 6 levels. Be thorough, student-friendly, and practical. Return a valid JSON object with keys: remember, understand, apply, analyze, evaluate, create. Each value should be a detailed string (multiple paragraphs) with bullet points and clear explanations.`;
      userPrompt = `Analyze this study content according to Bloom's Taxonomy:\n\n${content?.substring(0, 8000)}`;
    } else if (type === "questions") {
      systemPrompt = `You are an expert question generator. Based on the study content and Bloom's Taxonomy analysis, generate exactly 10 questions: 7 MCQ and 3 short answer. Return a valid JSON object with key "questions" containing an array. Each question object must have: id (number 1-10), type ("mcq" or "short"), question (string), options (array of 4 strings for MCQ, omit for short), correctAnswer (string - exact match for MCQ option or ideal short answer).`;
      userPrompt = `Generate questions based on this content:\n\n${content?.substring(0, 6000)}\n\nBloom's Analysis: ${JSON.stringify(bloomAnalysis)?.substring(0, 2000)}`;
    } else if (type === "evaluate") {
      systemPrompt = `You are an expert educational evaluator. Compare student answers to correct answers and provide detailed, encouraging feedback. Return a valid JSON object with key "results" containing an array of objects. Each object must have: correct (boolean), wellDone (string - what the student did well), needsImprovement (string - what needs work), areasToImprove (string - specific areas), studyTips (string - actionable study suggestions).`;
      userPrompt = `Evaluate these answers:\n\nQuestions and correct answers: ${JSON.stringify(questions)}\n\nStudent answers: ${JSON.stringify(answers)}`;
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI usage limit reached. Please add credits." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      throw new Error("AI analysis failed");
    }

    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content || "";

    // Parse JSON from AI response
    let parsed: any;
    try {
      // Try to extract JSON from markdown code blocks
      const jsonMatch = raw.match(/```(?:json)?\s*([\s\S]*?)```/);
      const jsonStr = jsonMatch ? jsonMatch[1].trim() : raw.trim();
      parsed = JSON.parse(jsonStr);
    } catch {
      // If JSON parsing fails, try to find JSON object in the text
      const startIdx = raw.indexOf("{");
      const endIdx = raw.lastIndexOf("}");
      if (startIdx !== -1 && endIdx !== -1) {
        try {
          parsed = JSON.parse(raw.substring(startIdx, endIdx + 1));
        } catch {
          throw new Error("Failed to parse AI response");
        }
      } else {
        throw new Error("Failed to parse AI response");
      }
    }

    if (type === "bloom") {
      return new Response(JSON.stringify({ analysis: parsed }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    } else if (type === "questions") {
      return new Response(JSON.stringify({ questions: parsed.questions || parsed }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    } else {
      return new Response(JSON.stringify({ results: parsed.results || parsed }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
  } catch (e) {
    console.error("Error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
