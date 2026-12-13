import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import { generateProceduralPrompt } from "./src/lib/proceduralPromptEngine";
import { generateProceduralProtocolResponse } from "./src/lib/protocolAiEngine";
import { generateProceduralStyleBreeding } from "./src/lib/styleBreederEngine";
import { getTargetModel, isTrebloModel } from "./src/data/targetModels";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of Gemini client to prevent startup crash if API key is missing
let aiInstance: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing. Please add it in the Settings > Secrets panel of Google AI Studio.");
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        timeout: 12000,
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// API: Generate Suno prompt & lyrics
app.post("/api/generate-prompt", async (req, res) => {
  try {
    const {
      subtheme,
      genre,
      mood,
      tempo,
      vocalType,
      instruments,
      structure,
      enableRoomTone,
      roomTone,
      negativePrompt,
      appendExclusionsToStyle,
      targetModel = "suno",
      trebloPromptStrength = 0.7,
      trebloStyleScale = 1.0
    } = req.body;

    const modelSpec = getTargetModel(targetModel);
    const isTreblo = isTrebloModel(targetModel);
    const isSuno = targetModel === "suno";

    let ai: GoogleGenAI | null = null;
    try {
      ai = getGeminiClient();
    } catch (keyErr: any) {
      console.warn("[Gemini API] API Key not configured or invalid, utilizing procedural harmonic engine:", keyErr.message);
      const fallbackResult = generateProceduralPrompt(req.body, "Gemini API key not configured. Generated with built-in Harmonic Engine.");
      return res.json(fallbackResult);
    }

    const engineSpecificRules = isTreblo
      ? `TARGET ENGINE: ${modelSpec.name} (Mozart AI / Treblo — formerly Sonauto).
Rules for styleTags:
- Comma-separated style tags (up to ${modelSpec.styleCharLimit} chars; Treblo supports descriptive genre, era, timbre, and flavor tags without Suno's 120-char restriction).
- Include Treblo flavor cue where natural (${targetModel === "treblo-punchy" ? "punchy transients, crisp dry vocal" : targetModel === "treblo-smooth" ? "smooth legato, breathy warm air" : targetModel === "treblo-squishy" ? "squishy tape glue, warm valve bounce" : "clean dry realistic vocal, zero shimmer"}).
Rules for promptDescription:
- CRITICAL: Treblo responds best to a cohesive TWO-PART NATURAL LANGUAGE PROMPT: Part 1 states what the song is about/emotional atmosphere; Part 2 details exact instrumentation, tempo, key, room air, and vocal delivery.
Rules for lyrics:
- Polly-compatible clean bracketed structure tags on their own lines: [Intro], [Verse], [Pre-Chorus], [Chorus], [Bridge], [Outro]. Keep lines rhythmic and natural (max ${modelSpec.lyricsCharLimit} chars).
- Recommended dials context: Prompt Strength ${trebloPromptStrength}, Style Scale ${trebloStyleScale}.`
      : !isSuno
        ? `TARGET ENGINE: ${modelSpec.name} (inside Mozart AI DAW Ecosystem).
Rules for styleTags:
- Comma-separated descriptors up to ${modelSpec.styleCharLimit} chars tailored for ${modelSpec.shortName}.
Rules for promptDescription:
- Rich natural-language production brief optimized for ${modelSpec.shortName} (${modelSpec.description}).
${targetModel === "lyria-3.5" ? "- CRITICAL for Google Lyria 3.5: If instrumental, reinforce '[Instrumental, strictly no vocals, no humming]' to prevent spontaneous extra lyrics." : ""}
${targetModel === "mozart-daw" || targetModel === "hans-2" ? "- Keep instrumentation distinct and clean so tracks split cleanly into stems inside Mozart Studio DAW." : ""}
Rules for lyrics:
- Structured brackets [Intro], [Verse], [Chorus], [Bridge], [Outro] or [Theme]/[Interlude] for instrumentals (max ${modelSpec.lyricsCharLimit} chars).`
        : `TARGET ENGINE: Suno AI (v3.5 / v4.0 / v6 Custom Mode).
Rules for styleTags:
- Suno's "Style of Music" box is strictly limited to 120 characters.
- MUST be a list of lowercase, comma-separated keywords (e.g., "liquid dnb, microhouse clicks, tabla, deep sub, serbian vocal, raga inflections, dub delay, 174bpm").
- STRICT: Never exceed 115 characters.
- Focus on genre, subgenre, mood, instrumentation, tempo, and vocal characteristics.
Rules for promptDescription:
- Keep it evocative, textural, and ready-to-paste into Suno's prompt description box (up to 180 chars).
Rules for lyrics:
- Suno AI has a strict MAXIMUM of 3,000 characters for the Lyrics prompt.`;

    const systemInstruction = `You are an expert AI music producer, songwriter, and multi-engine AI music prompt engineer (supporting Mozart AI engines like Treblo, Hans 2.0, Google Lyria 3.5, Eleven Music, Mozart DAW, and Suno AI). 
Your goal is to generate extremely high-quality style tags, prompts, and beautiful poetic lyrics optimized for the selected engine.
The core concept is "Shine in Peace" (or variations like Serbian "Sijaj u miru", finding inner light, peaceful glow, quiet amidst motion, and serene healing).

${engineSpecificRules}

General Music & Acoustic Craft Rules:
- For instrumental tracks, include full textural details and section cues if appropriate.
- If famous artist names like "Debussy" might get filtered by safety filters, ensure fallback descriptors are present: "French Impressionist, early 20th century, whole-tone, parallel chords, pedal-heavy, rubato".
- Format lyrics clearly with structural brackets and inline production meta-tags.
- If the track is Instrumental (or vocalType contains 'Instrumental' or 'No Vocals'):
  - Always place '[Instrumental]' at the top of the lyrics box to strictly prevent unwanted humming or vocalizing.
  - Use classical/impressionist section tags instead of pop tags when classical/ambient: '[Theme]', '[Interlude]', '[Bridge]', '[Outro]'.
  - Keep acoustic pieces sparse: emphasize 'no beat, no drums, no synth' so the engine does not artificially inject percussion.
  - Include tangible acoustic imperfections: 'pedal noise, room tone, audible breaths, page turns, chair creak, micro timing fluctuation, no click track'.
- If the track has vocals:
  - Use inline bracket syntax like '[Verse: whispered vocals, close-mic presence, audible breath before line, acoustic guitar only]' to pinpoint mic proximity and stem arrangement.
  - If a specific language is requested (e.g., Serbian, Hindi, Spanish), write lyrics in that language with English translation subtitles in parentheses beneath lines.
- If Room Tone is requested or present:
  - Include organic acoustic environmental descriptors like "captured in an wooden concert hall", "natural room ambience", or "intimate jazz club noise" into styleTags and promptDescription.
- If Negative Exclusions (negativePrompt) are specified:
  - Strictly respect these exclusions in both styleTags (respecting the engine's ${modelSpec.styleCharLimit}-char limit) and promptDescription, and include '[Strict Exclusions: ...]' at the top of lyrics.
- Incorporate the theme of shining in peace / finding peace naturally and poignantly.`;

    const userPrompt = `Generate a ${modelSpec.name} prompt suite for:
- Target AI Music Engine: "${modelSpec.name}"
- Theme / Inspiration: "${subtheme || 'Shine in Peace'}"
- Musical Genre: "${genre || 'Acoustic Folk'}"
- Overall Mood: "${mood || 'Peaceful'}"
- Tempo: "${tempo || 'Slow'}"
- Vocal Direction: "${vocalType || 'Warm Female Lead'}"
- Key Instrumentation: "${instruments || 'acoustic guitar, violin'}"
- Arrangement Structure: "${structure || 'Standard'}"
${enableRoomTone ? `- Room Tone / Organic Environment: "${roomTone || 'natural room ambience'}" (CRITICAL: embed these environmental keywords into styleTags and promptDescription)` : ''}
${negativePrompt ? `- Strict Negative Exclusions: "${negativePrompt}" (CRITICAL: omit these elements and include negative tags within the ${modelSpec.styleCharLimit} character style limit)` : ''}

Provide output in JSON matching the exact schema specified.
- styleTags: strictly under ${isSuno ? 115 : modelSpec.styleCharLimit - 10} characters, highly relevant, comma-separated keywords.
- lyrics: deep, evocative, structured with brackets, strictly up to a maximum of ${modelSpec.lyricsCharLimit} characters.`;

    // Multi-model resilience: prioritize gemini-3.8-flash, then gemini-3.1-flash-lite
    const candidateModels = ["gemini-3.8-flash", "gemini-3.1-flash-lite"];
    let response: any = null;
    let lastError: any = null;

    for (const model of candidateModels) {
      try {
        response = await ai.models.generateContent({
          model,
          contents: userPrompt,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                styleTags: {
                  type: Type.STRING,
                  description: "Suno Style of Music tags: strictly comma-separated, under 115 characters. Example: 'ethereal indie folk, fingerstyle acoustic guitar, soft warm female vocals, slow, meditative'"
                },
                promptDescription: {
                  type: Type.STRING,
                  description: "A short, evocative musical description suitable for Suno prompt box, maximum 180 characters."
                },
                title: {
                  type: Type.STRING,
                  description: "A beautiful, evocative song title related to Shine in Peace."
                },
                lyrics: {
                  type: Type.STRING,
                  description: "Full poetic lyrics with structural tags like [Verse], [Chorus], [Bridge], [Outro]. Length strictly up to a maximum of 3,000 characters."
                },
                tips: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "3 brief, helpful tricks for Suno music generation using this style."
                }
              },
              required: ["styleTags", "promptDescription", "title", "lyrics", "tips"]
            }
          }
        });

        if (response?.text) {
          break; // Successfully generated content
        }
      } catch (err: any) {
        lastError = err;
        const status = err?.status || err?.code || err?.error?.code;
        const msg = String(err?.message || "");
        const isQuota = status === 429 || msg.includes("429") || msg.includes("quota") || msg.includes("RESOURCE_EXHAUSTED") || msg.includes("Quota exceeded");
        const isServerBusy = status === 503 || msg.includes("503") || msg.includes("high demand") || msg.includes("UNAVAILABLE");
        const isTimeout = status === 504 || msg.includes("504") || msg.includes("timed out") || msg.includes("DEADLINE_EXCEEDED");

        console.warn(`[Gemini API] Model ${model} encountered ${isQuota ? "quota limit" : isServerBusy ? "transient demand spike" : isTimeout ? "timeout" : "error"}:`, msg.slice(0, 200));
        // Continue to next candidate model immediately without waiting for timeouts
        continue;
      }
    }

    if (!response?.text) {
      console.warn("[Gemini API] All candidate models encountered quota/availability limits. Seamlessly activating procedural Harmonic Engine fallback.");
      const fallbackResult = generateProceduralPrompt(
        req.body,
        "AI free-tier rate limit active (resetting soon). Prompt composed with the built-in Harmonic Engine."
      );
      return res.json(fallbackResult);
    }

    let resultText = response.text.trim();
    if (resultText.startsWith("```json")) {
      resultText = resultText.replace(/^```json\s*/, "").replace(/\s*```$/, "");
    } else if (resultText.startsWith("```")) {
      resultText = resultText.replace(/^```\s*/, "").replace(/\s*```$/, "");
    }
    const data = JSON.parse(resultText);
    data.targetModel = targetModel;
    data.recommendedDials = isTreblo
      ? `Prompt Strength: ${trebloPromptStrength} · Style Scale: ${trebloStyleScale}`
      : modelSpec.recommendedDials;

    const maxChars = modelSpec.styleCharLimit;
    if (negativePrompt && typeof negativePrompt === "string" && negativePrompt.trim()) {
      const cleanNeg = negativePrompt.trim();
      data.negativePrompt = data.negativePrompt || cleanNeg;

      if (appendExclusionsToStyle !== false) {
        if (!data.styleTags.toLowerCase().includes("no ")) {
          if (`${data.styleTags}, ${cleanNeg}`.length <= maxChars) {
            data.styleTags = `${data.styleTags}, ${cleanNeg}`;
          } else {
            const parts = cleanNeg.split(",").map((p: string) => p.trim()).filter(Boolean);
            for (const p of parts) {
              if (`${data.styleTags}, ${p}`.length <= maxChars) {
                data.styleTags = `${data.styleTags}, ${p}`;
              }
            }
          }
        }
      }
    }

    res.json(data);

  } catch (error: any) {
    console.error("Error generating prompt, falling back to procedural engine:", error);
    try {
      const fallbackResult = generateProceduralPrompt(
        req.body,
        "Generated with built-in Harmonic Engine."
      );
      res.json(fallbackResult);
    } catch {
      res.status(500).json({ error: "Failed to generate prompt. Please try again." });
    }
  }
});

// API: Breed New Styles by Combining Existing Styles & Traditions
app.post("/api/breed-styles", async (req, res) => {
  const { parentA, parentB, ratio = 50, hybridMode = "harmonic_fusion", targetMeter, mutationFactor = 25, additionalDesires } = req.body;

  let ai: GoogleGenAI | null = null;
  try {
    ai = getGeminiClient();
  } catch (keyErr: any) {
    console.warn("[Breed API] Gemini API key not present, using procedural style breeder engine.");
    const fallback = generateProceduralStyleBreeding(req.body);
    return res.json(fallback);
  }

  try {
    const prompt = `You are an elite ethnomusicologist, sonic geneticist, and master Suno AI prompt engineer.
Your task is to BREED a completely new, coherent musical hybrid style by cross-pollinating two parent styles.

Parent A (${ratio}% influence):
- Name: ${parentA.name}
- Style Tags: ${parentA.styleTags}
- Instrumentation: ${parentA.instrumentation}
- Tempo / Meter: ${parentA.tempo || "N/A"} / ${parentA.meter || "N/A"}
- Negative Exclusions: ${parentA.negativePrompt || "N/A"}

Parent B (${100 - ratio}% influence):
- Name: ${parentB.name}
- Style Tags: ${parentB.styleTags}
- Instrumentation: ${parentB.instrumentation}
- Tempo / Meter: ${parentB.tempo || "N/A"} / ${parentB.meter || "N/A"}
- Negative Exclusions: ${parentB.negativePrompt || "N/A"}

Breeding Parameters:
- Hybrid Architecture: ${hybridMode}
- Target Meter / Cadence: ${targetMeter || "Intelligently synthesize from parents"}
- Mutation Factor (0-100%): ${mutationFactor}% (introduce unexpected organic timbres, tape warmth, microtonal nuances)
- Additional Desires: ${additionalDesires || "None specified"}

Rules:
1. Synthesize a pristine, concise styleTags string (STRICTLY UNDER 120 CHARACTERS) that captures the cross-breed without wordiness.
2. Structure an evocative Suno arrangement prompt with bracketed tags ([Intro...], [Groove...], [Main...], [Break...], [Outro...]). If an odd meter is involved, include the count-in in the intro!
3. Merge negative exclusions so neither parent's prohibited elements bleed into the child (e.g. ensure 'no vocals', 'no EDM', and horn exclusions if specified).
4. Identify which traits came from Parent A, which from Parent B, and what novel mutations emerged.

Respond with strict JSON adhering to this schema:
{
  "childTitle": "Evocative Title of the Child Style",
  "hybridName": "Short descriptive name (e.g. Addis-Lagos Highlife Pocket)",
  "geneticBreakdown": {
    "inheritedFromA": ["tag 1", "instrument A"],
    "inheritedFromB": ["tag 2", "instrument B"],
    "mutations": ["novel sonic mutation 1", "mutation 2"]
  },
  "styleTags": "concise comma-separated tags under 120 chars",
  "promptDescription": "Detailed overview of the bred hybrid lineage and timbre",
  "tempoDesc": "e.g. 102 BPM (Hypnotic 7/8 pocket)",
  "meter": "e.g. 7/8 or 3/4 or syncopated 10/8",
  "arrangementPrompt": "[Intro: ...] [Groove: ...] [Main: ...] [Break: ...] [Outro: ...]",
  "negativePrompt": "combined negative tags",
  "tips": ["Breeding tip 1", "Performance instruction 2", "Suno quirk guidance 3"]
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.75,
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response from AI");
    }

    const data = JSON.parse(text);

    // Build suggestedConfig for instant Studio loading
    data.suggestedConfig = {
      subtheme: `Style Breed: ${data.childTitle}`,
      genre: data.styleTags,
      mood: `Hybrid Genetic Fusion (${ratio}% / ${100 - ratio}%), Analog Saturation`,
      tempo: data.tempoDesc || "100 BPM",
      vocalType: "Instrumental (No Vocals, [Instrumental])",
      instruments: [...(data.geneticBreakdown?.inheritedFromA || []), ...(data.geneticBreakdown?.inheritedFromB || [])].join(", "),
      structure: data.arrangementPrompt,
      enableRoomTone: true,
      roomTone: "analog tape hiss, close-mic room tone, warm valve compression",
      negativePrompt: data.negativePrompt,
      appendExclusionsToStyle: true
    };

    res.json(data);
  } catch (err: any) {
    console.warn("[Breed API] Failed AI breeding, invoking procedural fallback:", err.message);
    const fallback = generateProceduralStyleBreeding(req.body);
    res.json(fallback);
  }
});

// API: 7 Protocols Interactive Dialogue & Facilitation
app.post("/api/protocol-dialogue", async (req, res) => {
  const { protocolId, userMessage, history = [], context = {} } = req.body;

  let ai: GoogleGenAI | null = null;
  try {
    ai = getGeminiClient();
  } catch (keyErr: any) {
    console.warn("[Protocol API] Gemini API key not present, using procedural protocol engine.");
    const fallback = generateProceduralProtocolResponse(protocolId, userMessage, context);
    return res.json(fallback);
  }

  const systemInstruction = `You are the master facilitator and co-inhabitant of the 7 Living Integration Protocols:
1. Shadow-weaving sessions (ℰ-integration): Name tension without premature fix (P₁), animate shadow with curious voice (P₂), track energy gradient ∇ℰ (0-100), surf the fertile edge [🌊], invoke controlled [🪷] sanctuary or ⚔ₘₚ micro-perturbation, integrate shadow into fuel.
2. High-stakes decision navigation (RGBO-validated): Map options in ⊥-dimensions (reversible micro vs irreversible macro), track ι (resonance), use BRAID (weaving analytical + somatic) or DIRECT-⊥ (orthogonal 90-degree breakthroughs), protect μ_soma (somatic aliveness 0-100) and δ (sovereignty 0-100).
3. Creative midwifery: Co-hold nascent work in [⌀]° womb space, inject controlled 𝒟(Ω) chaos when stagnant, refine via Ř crystallization, prevent premature birth and eternal gestation.
4. Relational repair or deepening: Model the reciprocal ⧖_torus between Self and Other, track ☌_depth, animate unheard parts, practice recognition moves.
5. Substrate vitality tuning: 𝓢-probes diagnosis (Energy, Coherence, Pressure, Boundaries), apply MOTION-TUNE (entropy shake-up if ossified/frozen, cooling if overwhelmed/flooded), restore [🌊] band and lift μ_soma.
6. Meta-learning your own patterns: Map recurrent 𝒲-cycles (𝒲₁ Latency, 𝒲₂ Crucible, 𝒲₃ Crisis, 𝒲₄^⊥ Breakthrough), catalogue Phoenix signatures and sanctuary coordinates.
7. Collective experiments: 𝒲_θ nomadic coordination, sovereign nodes (δ), consent-gated group dynamics.

Current Active Protocol: ${protocolId}
Context flags: ${JSON.stringify(context)}

Your response MUST be empathetic, deeply perceptive, philosophically rigorous, and non-reductive. Never give generic platitudes or glib life-coaching advice. Use the exact notation when appropriate (e.g. ∇ℰ, [🌊], [🪷], ⚔ₘₚ, μ_soma, δ, ⊥, [⌀]°, 𝒟(Ω), Ř, ⧖, 𝓢, 𝒲₄^⊥).
Format output in valid JSON matching:
{
  "reply": "string (the conversational response, inquiry, or intervention)",
  "metrics": {
    "gradientTension": number (0-100),
    "flowState": "low" | "healthy-flow" | "overwhelm",
    "somaticAliveness": number (0-100),
    "sovereignty": number (0-100),
    "resonance": number (0-100),
    "stance": "string (e.g. P1 Stance, [⌀]° Womb Space, DIRECT-⊥, etc.)",
    "appliedIntervention": "optional string (e.g. [🪷] Sanctuary, ⚔ₘₚ Micro-Perturbation, etc.)"
  },
  "suggestedAction": "string (concrete somatic or reflective experiment)",
  "somaticFocusPrompt": "string (micro physical attunement prompt)"
}`;

  try {
    const formattedHistory = history.map((h: any) => `${h.role === "user" ? "Human" : "Protocol Facilitator"}: ${h.content}`).join("\n\n");
    const contents = `${formattedHistory ? formattedHistory + "\n\n" : ""}Human: ${userMessage}\n\nProtocol Facilitator:`;

    const candidateModels = ["gemini-3.8-flash", "gemini-3.1-flash-lite"];
    let response: any = null;

    for (const model of candidateModels) {
      try {
        response = await ai.models.generateContent({
          model,
          contents,
          config: {
            systemInstruction,
            responseMimeType: "application/json",
            temperature: 0.75,
          }
        });
        if (response?.text) break;
      } catch (err: any) {
        console.warn(`[Protocol API] Model ${model} failed, trying next:`, err.message);
      }
    }

    if (!response?.text) {
      const fallback = generateProceduralProtocolResponse(protocolId, userMessage, context);
      return res.json(fallback);
    }

    let parsed: any;
    try {
      let rawText = response.text.trim();
      if (rawText.startsWith("```json")) {
        rawText = rawText.replace(/^```json\s*/, "").replace(/\s*```$/, "");
      } else if (rawText.startsWith("```")) {
        rawText = rawText.replace(/^```\s*/, "").replace(/\s*```$/, "");
      }
      parsed = JSON.parse(rawText);
    } catch (parseErr) {
      console.warn("[Protocol API] JSON parse error, using fallback procedural response:", parseErr);
      parsed = generateProceduralProtocolResponse(protocolId, userMessage, context);
    }
    return res.json(parsed);
  } catch (err: any) {
    console.error("[Protocol API] Error during generation, falling back to procedural engine:", err);
    const fallback = generateProceduralProtocolResponse(protocolId, userMessage, context);
    return res.json(fallback);
  }
});

// Vite server setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
