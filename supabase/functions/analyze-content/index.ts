import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version, x-my-custom-header",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const body = await req.json().catch(() => ({}));
    const { content, type, bloomAnalysis, questions, answers, numQuestions, difficulty } = body;

    if (!type) throw new Error("Missing request type");
    if ((type === "bloom" || type === "questions") && !content) {
      throw new Error("Missing content for analysis");
    }

    let systemPrompt = "";
    let userPrompt = "";

    if (type === "bloom") {
      systemPrompt = `You are an expert educational content analyst specializing in Bloom's Taxonomy. Analyze the given study content and provide a detailed breakdown for each of the 6 levels: remember, understand, apply, analyze, evaluate, create. Be thorough, student-friendly, and practical. Return ONLY a valid JSON object.`;
      userPrompt = `Analyze this study content according to Bloom's Taxonomy:\n\n${content?.substring(0, 8000)}`;
    } else if (type === "questions") {
      const qCount = numQuestions?.includes("-") ? numQuestions.split("-")[1] : (numQuestions || "10");
      systemPrompt = `You are an expert question generator. Based on the study content and Bloom's Taxonomy analysis, generate exactly ${qCount} questions with ${difficulty || 'Intermediate'} difficulty.
      Difficulty Guide:
      - Beginner: Focus on direct recall and basic understanding. Simple language.
      - Intermediate: Focus on application and analysis. Requires connecting concepts.
      - Advanced: Focus on evaluation and creation. High-level critical thinking and complex scenarios.
      
      Questions should be a mix of MCQ (70%) and short answer (30%).
      Return ONLY a valid JSON object with key "questions" containing an array. Each question object must have: id (number starting from 1), type ("mcq" or "short"), question (string), options (array of 4 strings for MCQ), correctAnswer (string).
      Ensure the JSON is perfectly formatted and contains NO other text.`;
      userPrompt = `Generate ${qCount} ${difficulty} questions based on this content:\n\n${content?.substring(0, 10000)}\n\nBloom's Analysis: ${JSON.stringify(bloomAnalysis)?.substring(0, 4000)}`;
    } else if (type === "evaluate") {
      systemPrompt = `You are an expert educational evaluator. Compare student answers to correct answers and provide detailed, encouraging feedback. Return ONLY a valid JSON object with key "results" containing an array of objects. Each object must have: correct (boolean), wellDone (string), needsImprovement (string), areasToImprove (string), studyTips (string).`;
      userPrompt = `Evaluate these answers:\n\nQuestions and correct answers: ${JSON.stringify(questions)}\n\nStudent answers: ${JSON.stringify(answers)}`;
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o", // Using a highly stable model for the gateway
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.7,
        response_format: { type: "json_object" }
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("AI gateway error status:", response.status);
      console.error("AI gateway error body:", errorData);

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
      throw new Error(`AI analysis failed: ${errorData.message || response.statusText}`);
    }

    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content || "";

    // Parse JSON from AI response
    let parsed: any;
    try {
      parsed = JSON.parse(raw);
    } catch {
      // Fallback extraction if not clean JSON
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          parsed = JSON.parse(jsonMatch[0]);
        } catch {
          throw new Error("Failed to parse AI response as JSON");
        }
      } else {
        throw new Error("AI response did not contain valid JSON");
      }
    }

    let resultData: any;
    if (type === "bloom") {
      resultData = { analysis: parsed };
    } else if (type === "questions") {
      resultData = { questions: parsed.questions || parsed };
    } else {
      resultData = { results: parsed.results || parsed };
    }

    return new Response(JSON.stringify(resultData), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (e) {
    console.error("Edge Function Error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "An unexpected error occurred" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
