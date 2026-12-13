import { PromptConfig, PromptResult } from "../types";

export type TargetMusicModelId =
  | "suno"
  | "treblo"
  | "treblo-punchy"
  | "treblo-smooth"
  | "treblo-squishy"
  | "hans-2"
  | "lyria-3.5"
  | "eleven-music"
  | "mozart-daw";

export interface TargetMusicModel {
  id: TargetMusicModelId;
  name: string;
  shortName: string;
  ecosystem: "Mozart AI — Treblo" | "Mozart AI" | "Suno AI";
  flavorBadge: string;
  description: string;
  styleCharLimit: number;
  lyricsCharLimit: number;
  styleBoxLabel: string;
  promptBoxLabel: string;
  lyricsBoxLabel: string;
  negativeBoxLabel: string;
  recommendedDials: string;
  strengths: string[];
  rulesOfThumb: { title: string; detail: string }[];
}

export const TARGET_MUSIC_MODELS: TargetMusicModel[] = [
  {
    id: "treblo",
    name: "Treblo (Standard — Mozart AI / Sonauto)",
    shortName: "Treblo",
    ecosystem: "Mozart AI — Treblo",
    flavorBadge: "Dry Vocal Realism",
    description:
      "Formerly Sonauto. Renowned inside Mozart AI for ultra-realistic, clean, dry vocals with zero metallic shimmer, rich natural-language prompt comprehension, and Polly lyric sync.",
    styleCharLimit: 450,
    lyricsCharLimit: 5000,
    styleBoxLabel: "Treblo Style Tags (Optional / Auto-Inferred)",
    promptBoxLabel: "Treblo Two-Part Natural Language Prompt",
    lyricsBoxLabel: "Lyrics & Structural Brackets (Polly Compatible)",
    negativeBoxLabel: "Avoid / Negative Descriptors (Embed in Prompt)",
    recommendedDials: "Prompt Strength: 0.65–0.80 · Style Scale: Balanced",
    strengths: [
      "Clean, dry studio vocals without AI metallic shimmer",
      "Excels at two-part natural language sentences",
      "Flexible style tag matrix beyond 120 characters"
    ],
    rulesOfThumb: [
      {
        title: "Two-Part Sentence Formula",
        detail:
          "Describe what the song is about first, then how it should sound (instruments, tempo, key, room air, vocal delivery)."
      },
      {
        title: "Style Tags Are Additive",
        detail:
          "Treblo can auto-infer tags from your description, or combine focused comma-separated style tags without a strict 120-char ceiling."
      },
      {
        title: "Prompt Strength Dial (0.5–0.8)",
        detail:
          "Raise Prompt Strength toward 0.80 if Treblo drifts from your instrumentation; lower toward 0.55 for looser human groove."
      },
      {
        title: "Polly & Bracket Tags",
        detail:
          "Place [Intro], [Verse], [Pre-Chorus], [Chorus], [Bridge], and [Outro] on their own lines for tight structural pacing."
      }
    ]
  },
  {
    id: "treblo-punchy",
    name: "Treblo Punchy (Mozart AI)",
    shortName: "Treblo Punchy",
    ecosystem: "Mozart AI — Treblo",
    flavorBadge: "Crisp & Forward",
    description:
      "Mozart AI's high-impact Treblo variant. Emphasizes tight drum transients, forward dry lead vocals, and crisp rhythmic articulation.",
    styleCharLimit: 450,
    lyricsCharLimit: 5000,
    styleBoxLabel: "Treblo Punchy Style Tags",
    promptBoxLabel: "Treblo Punchy Natural Language Prompt",
    lyricsBoxLabel: "Lyrics & Tight Cue Brackets",
    negativeBoxLabel: "Negative Descriptors",
    recommendedDials: "Prompt Strength: 0.70–0.85 · Transient Focus",
    strengths: [
      "Snap and attack on acoustic drums & percussion",
      "Forward, present vocal pocket with zero wash",
      "Ideal for Afro-groove, funk, pop, and odd-meter pockets"
    ],
    rulesOfThumb: [
      {
        title: "Transient Clarity",
        detail:
          "Highlight percussive attack words (e.g., 'dry snare crack, fingerpicked attack, tight pocket') for maximum punch."
      },
      {
        title: "Keep Lines Concise",
        detail:
          "Punchy locks tightly to rhythmic syllabic phrasing—keep verse lines rhythmic and uncluttered."
      },
      {
        title: "Dry Room Physics",
        detail:
          "Pairs naturally with small wooden studios and Stax-style slap-back descriptions."
      }
    ]
  },
  {
    id: "treblo-smooth",
    name: "Treblo Smooth (Mozart AI)",
    shortName: "Treblo Smooth",
    ecosystem: "Mozart AI — Treblo",
    flavorBadge: "Silky & Intimate",
    description:
      "Mozart AI's velvety Treblo flavor tailored for breathy jazz vocals, neo-soul, French Impressionist felt piano, and silky acoustic blends.",
    styleCharLimit: 450,
    lyricsCharLimit: 5000,
    styleBoxLabel: "Treblo Smooth Style Tags",
    promptBoxLabel: "Treblo Smooth Natural Language Prompt",
    lyricsBoxLabel: "Lyrics & Flowing Section Tags",
    negativeBoxLabel: "Negative Descriptors",
    recommendedDials: "Prompt Strength: 0.60–0.75 · Organic Rubato",
    strengths: [
      "Silky vocal breath and gentle legato transitions",
      "Lush acoustic resonance without digital gloss",
      "Ideal for jazz ballads, Debussy-style piano, and Ragas"
    ],
    rulesOfThumb: [
      {
        title: "Legato & Breath Cues",
        detail:
          "Describe air, microphone proximity, and sustain ('close-mic breath, warm valve air, half-pedal sustain')."
      },
      {
        title: "Moderate Prompt Strength",
        detail:
          "Set Prompt Strength around 0.60–0.70 to allow natural rubato timing drift and expressive phrasing."
      },
      {
        title: "Smooth Harmonic Transitions",
        detail:
          "Works well with modal jazz, Neo-Riemannian shifts, and impressionist unresolved chords."
      }
    ]
  },
  {
    id: "treblo-squishy",
    name: "Treblo Squishy (Mozart AI)",
    shortName: "Treblo Squishy",
    ecosystem: "Mozart AI — Treblo",
    flavorBadge: "Tape Glue & Bounce",
    description:
      "Mozart AI's warm, compressed, tape-saturated Treblo variant with elastic low-end bounce and lo-fi analog glue.",
    styleCharLimit: 450,
    lyricsCharLimit: 5000,
    styleBoxLabel: "Treblo Squishy Style Tags",
    promptBoxLabel: "Treblo Squishy Natural Language Prompt",
    lyricsBoxLabel: "Lyrics & Pocket Structure Tags",
    negativeBoxLabel: "Negative Descriptors",
    recommendedDials: "Prompt Strength: 0.65–0.80 · Analog Tape Glue",
    strengths: [
      "Elastic sub-bass and saturated analog tape compression",
      "Warm lo-fi pocket ideal for dub, soul, and microhouse",
      "Organic valve-style harmonic saturation"
    ],
    rulesOfThumb: [
      {
        title: "Lean Into Texture",
        detail:
          "Specify tape hiss, valve saturation, and woofer warmth—Squishy responds vividly to analog hardware cues."
      },
      {
        title: "Pocket Groove",
        detail:
          "Great for unquantized swung 16ths, Black Ark dub chambers, and Muscle Shoals swamp bass."
      }
    ]
  },
  {
    id: "hans-2",
    name: "Hans 2.0 (Mozart AI Native)",
    shortName: "Hans 2.0",
    ecosystem: "Mozart AI",
    flavorBadge: "Balanced Multi-Genre",
    description:
      "Mozart AI's flagship native generative engine. Delivers balanced, musical arrangements across rock, pop, jazz, and folk, built to drop straight into Mozart Studio's DAW timeline.",
    styleCharLimit: 400,
    lyricsCharLimit: 4500,
    styleBoxLabel: "Hans 2.0 Genre & Arrangement Tags",
    promptBoxLabel: "Hans 2.0 Musical Direction Prompt",
    lyricsBoxLabel: "Lyrics & DAW Section Markers",
    negativeBoxLabel: "Exclusions / Avoidances",
    recommendedDials: "Mozart Native Layer · Ready for Stem Separation",
    strengths: [
      "Reliable song structure & balanced multi-instrument mix",
      "Strong chord-progression adherence across genres",
      "Clean stems for Mozart Studio VST & timeline editing"
    ],
    rulesOfThumb: [
      {
        title: "Arrangement-First Prompting",
        detail:
          "Hans 2.0 excels when you specify the rhythm section roles clearly (bassline, drums, chordal instrument, lead)."
      },
      {
        title: "DAW Stem Ready",
        detail:
          "After generating with Hans 2.0 in Mozart AI, split stems directly onto timeline tracks to mute or swap instruments."
      },
      {
        title: "Clear Section Markers",
        detail:
          "Use standard [Intro], [Verse], [Chorus], [Bridge], [Outro] tags for tight arrangement transitions."
      }
    ]
  },
  {
    id: "lyria-3.5",
    name: "Google Lyria 3.5 (Mozart AI)",
    shortName: "Lyria 3.5",
    ecosystem: "Mozart AI",
    flavorBadge: "Scoring & Atmospheric",
    description:
      "Google DeepMind's generative music model integrated inside Mozart AI. Exceptional for cinematic orchestration, impressionist acoustics, intricate jazz harmonies, and sweeping atmospheric textures.",
    styleCharLimit: 500,
    lyricsCharLimit: 4000,
    styleBoxLabel: "Lyria 3.5 Sonic & Orchestral Tags",
    promptBoxLabel: "Lyria 3.5 Rich Descriptive Brief",
    lyricsBoxLabel: "Instrumental Cues / Vocalise / Lyrics",
    negativeBoxLabel: "Strict Negative Guardrails",
    recommendedDials: "Atmospheric & Scoring Depth · Anti-Spontaneous-Lyric Guard",
    strengths: [
      "Extraordinary orchestral, modal, and impressionist realism",
      "Deep spatial depth and subtle acoustic micro-dynamics",
      "Ideal for film scoring, ambient, raga, and chamber works"
    ],
    rulesOfThumb: [
      {
        title: "Guard Against Extra Lyrics",
        detail:
          "Lyria 3.5 can spontaneously add vocals if left ambiguous—keep [Instrumental, strictly no vocals, no humming] prominent for instrumentals."
      },
      {
        title: "Rich Acoustic & Spatial Detail",
        detail:
          "Describe hall acoustics, mic placement, harmonic scales (whole-tone, Dorian, Raga), and dynamic arcs in full sentences."
      },
      {
        title: "Pair With Mozart Stem Split",
        detail:
          "Use Mozart Studio's stem splitter on Lyria renders to isolate orchestral strings, piano, or wind layers."
      }
    ]
  },
  {
    id: "eleven-music",
    name: "Eleven Music (Mozart AI)",
    shortName: "Eleven Music",
    ecosystem: "Mozart AI",
    flavorBadge: "Studio Vocal & Audio",
    description:
      "ElevenLabs' high-fidelity generative music engine inside Mozart AI. Delivers hyper-detailed acoustic timbre, lifelike vocal intimacy, and ultra-clean stem separation.",
    styleCharLimit: 450,
    lyricsCharLimit: 4000,
    styleBoxLabel: "Eleven Music Timbre & Genre Tags",
    promptBoxLabel: "Eleven Music Studio Prompt",
    lyricsBoxLabel: "Lyrics & Micro-Delivery Cues",
    negativeBoxLabel: "Avoidances / Negative Cues",
    recommendedDials: "High-Fidelity Audio · Granular Vocal Presence",
    strengths: [
      "Intimate close-mic vocal nuance & articulation",
      "Crisp acoustic realism on strings, brass, and percussion",
      "Seamless integration with Mozart AI stem editing"
    ],
    rulesOfThumb: [
      {
        title: "Specify Micro-Acoustic Details",
        detail:
          "Include breath texture, room proximity, and instrument articulation (e.g., 'Harmon mute trumpet, finger squeak, dry booth')."
      },
      {
        title: "Explicit Language & Accent Cues",
        detail:
          "Eleven Music handles multilingual phonetics and subtle vocal inflections cleanly when specified directly."
      }
    ]
  },
  {
    id: "mozart-daw",
    name: "Mozart Studio DAW (Multi-Model Stem Mode)",
    shortName: "Mozart DAW",
    ecosystem: "Mozart AI",
    flavorBadge: "Timeline & Stems",
    description:
      "Formats prompts specifically for Mozart AI's browser DAW workflow—optimizing instrument separation so generated tracks split cleanly into vocals, bass, drums, and keys/melody stems.",
    styleCharLimit: 450,
    lyricsCharLimit: 5000,
    styleBoxLabel: "Mozart DAW Stem-Clean Tags",
    promptBoxLabel: "Mozart Studio Production Brief",
    lyricsBoxLabel: "Timeline Markers & Stem Cues",
    negativeBoxLabel: "Mix Clutter Exclusions",
    recommendedDials: "Multi-Engine Comparison + Stem Separation Timeline",
    strengths: [
      "Clean frequency separation for stem extraction",
      "Explicit BPM & key anchoring for DAW grid alignment",
      "Ready for VST overdubs and live collaboration"
    ],
    rulesOfThumb: [
      {
        title: "Anchor BPM & Key Explicitly",
        detail:
          "Always state exact BPM and musical key in the prompt so generated audio snaps cleanly onto Mozart Studio's DAW grid."
      },
      {
        title: "Avoid Overlapping Frequencies",
        detail:
          "Keep arrangements focused (3–4 distinct instrument roles) so Mozart's stem splitter cleanly separates drums, bass, vocals, and lead."
      }
    ]
  },
  {
    id: "suno",
    name: "Suno AI (v3.5 / v4.0 / v6)",
    shortName: "Suno",
    ecosystem: "Suno AI",
    flavorBadge: "120-Char Tags",
    description:
      "Standalone Suno AI Custom Mode workflow featuring strict 120-character Style of Music tags, Exclude Styles box, and 3,000-character bracketed lyrics.",
    styleCharLimit: 120,
    lyricsCharLimit: 3000,
    styleBoxLabel: "1. Style of Music Tags (Suno Custom Mode)",
    promptBoxLabel: "2. Ready-to-Paste Suno Prompt",
    lyricsBoxLabel: "3. Custom Lyrics / Section Cues",
    negativeBoxLabel: "Strict Negative Exclusions (Exclude Styles Box)",
    recommendedDials: "Audio Influence: 81%–95% · Custom Mode ON",
    strengths: [
      "Compact 120-character keyword optimization",
      "Native Exclude Styles guardrail support",
      "Full Custom Mode [Intro]/[Verse]/[Chorus] bracket syntax"
    ],
    rulesOfThumb: [
      {
        title: "120-Character Style Limit",
        detail:
          "Suno's Style of Music box strictly limits input to 120 characters of comma-separated keywords."
      },
      {
        title: "3,000-Character Lyrics Cap",
        detail:
          "Place [Instrumental] at the top for instrumentals, and keep lyrics/meta-tags under 3,000 characters."
      },
      {
        title: "Exclude Styles Box",
        detail:
          "Paste negative keywords ('no saxophone, no vocals, no reverb plugins') into Suno's Exclude Styles input."
      }
    ]
  }
];

export function getTargetModel(id?: TargetMusicModelId): TargetMusicModel {
  return TARGET_MUSIC_MODELS.find((m) => m.id === id) || TARGET_MUSIC_MODELS[0];
}

export function isTrebloModel(id?: TargetMusicModelId): boolean {
  return Boolean(id && id.startsWith("treblo"));
}

export function isMozartEcosystemModel(id?: TargetMusicModelId): boolean {
  return Boolean(id && id !== "suno");
}

/**
 * Adapts an existing PromptResult (for example from a preset or previous generation)
 * so its promptDescription, styleTags, lyrics, and tips match the selected Treblo or Mozart AI model.
 */
export function adaptPromptResultForModel(
  baseResult: PromptResult,
  config: PromptConfig,
  modelId: TargetMusicModelId
): PromptResult {
  const model = getTargetModel(modelId);

  if (modelId === "suno") {
    const trimmedTags =
      baseResult.styleTags.length > 120
        ? baseResult.styleTags.slice(0, 117).trim() + "..."
        : baseResult.styleTags;
    return {
      ...baseResult,
      styleTags: trimmedTags,
      targetModel: "suno"
    };
  }

  const isTreblo = isTrebloModel(modelId);
  const flavorNote =
    modelId === "treblo-punchy"
      ? "Crisp transient punch, tight percussive attack, dry forward vocal presence."
      : modelId === "treblo-smooth"
        ? "Silky smooth legato phrasing, breathy intimacy, warm acoustic bloom."
        : modelId === "treblo-squishy"
          ? "Warm tape-saturated compression, elastic low-end bounce, analog valve glue."
          : modelId === "treblo"
            ? "Ultra-clean dry vocal realism, zero metallic shimmer, organic room presence."
            : modelId === "hans-2"
              ? "Balanced multi-genre arrangement optimized for Hans 2.0 musicality and stem clarity."
              : modelId === "lyria-3.5"
                ? "Sweeping atmospheric depth, intricate harmonic motion, and orchestral/acoustic nuance for Google Lyria 3.5."
                : modelId === "eleven-music"
                  ? "Studio-grade micro-acoustic detail, tactile breath, and high-definition timbre for Eleven Music."
                  : "Clean frequency-separated arrangement with locked BPM/key cues for Mozart Studio DAW stem extraction.";

  const negText = (baseResult.negativePrompt || config.negativePrompt || "").trim();
  const roomText = config.enableRoomTone && config.roomTone ? ` Captured with ${config.roomTone}.` : "";

  let adaptedDescription = baseResult.promptDescription;
  if (isTreblo) {
    // Treblo thrives on a cohesive two-part natural language sentence: Concept + Sound/Instrumentation/Tempo/Vocal
    const conceptPart = config.subtheme
      ? `${config.subtheme}.`
      : `${baseResult.title}.`;
    const soundPart = `${config.genre || "Organic acoustic"} with ${config.mood || "serene"} atmosphere, featuring ${config.instruments || "acoustic instruments"}, ${config.vocalType || "dry intimate vocal"} at ${config.tempo || "moderate tempo"}. ${flavorNote}${roomText}`;
    adaptedDescription = `${conceptPart} ${soundPart}${negText ? ` Strictly avoid: ${negText}.` : ""}`;
  } else {
    adaptedDescription = `[${model.shortName} Mode] ${baseResult.promptDescription} ${flavorNote}${roomText}${negText ? ` Avoid: ${negText}.` : ""}`;
  }

  // Expand style tags cleanly for Treblo/Mozart (not constrained to Suno's 120-char ceiling)
  const extraModelTag =
    modelId === "treblo-punchy"
      ? "treblo punchy, crisp transients, dry vocal"
      : modelId === "treblo-smooth"
        ? "treblo smooth, silky phrasing, warm air"
        : modelId === "treblo-squishy"
          ? "treblo squishy, analog tape glue, warm bounce"
          : modelId === "treblo"
            ? "treblo, clean dry vocal, organic realism"
            : modelId === "hans-2"
              ? "hans 2.0, balanced arrangement, mozart studio"
              : modelId === "lyria-3.5"
                ? "lyria 3.5, atmospheric scoring, deep resonance"
                : modelId === "eleven-music"
                  ? "eleven music, high-fidelity timbre, close-mic detail"
                  : "mozart daw, stem-clean mix, grid-locked";

  let adaptedTags = baseResult.styleTags;
  if (!adaptedTags.toLowerCase().includes(model.shortName.toLowerCase().split(" ")[0])) {
    adaptedTags = `${adaptedTags}, ${extraModelTag}`;
  }
  if (negText && !adaptedTags.toLowerCase().includes("no ")) {
    adaptedTags = `${adaptedTags}, ${negText}`;
  }
  if (adaptedTags.length > model.styleCharLimit) {
    adaptedTags = adaptedTags.slice(0, model.styleCharLimit - 3).trim() + "...";
  }

  const adaptedTips = [
    `Formatted for ${model.name} (${model.recommendedDials}).`,
    ...model.rulesOfThumb.slice(0, 2).map((r) => `${r.title}: ${r.detail}`),
    ...(baseResult.tips || []).slice(0, 1)
  ];

  return {
    ...baseResult,
    styleTags: adaptedTags,
    promptDescription: adaptedDescription,
    tips: adaptedTips,
    targetModel: modelId,
    recommendedDials: model.recommendedDials
  };
}
