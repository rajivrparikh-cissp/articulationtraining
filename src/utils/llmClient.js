// ==============================================================================
// Unified Multi-Provider Commercial LLM Client (BYOK — Bring Your Own Key)
// Supports:
//   - Google Gemini (Native Audio + Text)
//   - OpenAI ChatGPT (Native Audio + Text)
//   - Anthropic Claude
//   - xAI Grok
//   - DeepSeek (China)
//   - Alibaba Qwen / DashScope (China)
//   - Moonshot Kimi (China)
//   - Zhipu GLM (China)
//   - Local Ollama (LLaMA 3.2)
// ==============================================================================

const LLM_CONFIG_KEY = 'exec_voice_llm_config_v1';

export const LLM_PROVIDERS = [
  {
    id: 'gemini',
    name: 'Google Gemini',
    region: 'Global',
    supportsNativeAudio: true,
    badge: 'Best for Audio Review',
    defaultModel: '',
    models: [],
    keyPlaceholder: 'AIzaSy...',
    docsUrl: 'https://aistudio.google.com/apikey',
    description:
      'Listens directly to your uploaded audio file (native multimodal audio) to detect mispronounced vowels, dropped consonants, and Australian intonation.'
  },
  {
    id: 'openai',
    name: 'OpenAI ChatGPT',
    region: 'Global',
    supportsNativeAudio: true,
    badge: 'Audio + GPT',
    defaultModel: '',
    models: [],
    keyPlaceholder: 'sk-proj-...',
    docsUrl: 'https://platform.openai.com/api-keys',
    description:
      'Supports direct audio listening with audio-capable GPT models (WAV/MP3) and executive coaching.'
  },
  {
    id: 'claude',
    name: 'Anthropic Claude',
    region: 'Global',
    supportsNativeAudio: false,
    badge: 'Deep Clinical Coaching',
    defaultModel: '',
    models: [],
    keyPlaceholder: 'sk-ant-...',
    docsUrl: 'https://console.anthropic.com/settings/keys',
    description:
      'Exceptional nuanced clinical writing for 2–3 page speech pathology reports and boardroom articulation coaching (uses transcript + reference text).'
  },
  {
    id: 'grok',
    name: 'xAI Grok',
    region: 'Global',
    supportsNativeAudio: false,
    badge: 'Direct & Sharp',
    defaultModel: '',
    models: [],
    keyPlaceholder: 'xai-...',
    docsUrl: 'https://console.x.ai/',
    description:
      'Direct, uncompromising executive communication feedback via xAI OpenAI-compatible API.'
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    region: 'China',
    supportsNativeAudio: false,
    badge: 'High-Value Reasoning',
    defaultModel: '',
    models: [],
    keyPlaceholder: 'sk-...',
    docsUrl: 'https://platform.deepseek.com/api_keys',
    description:
      'Leading Chinese LLM with deep analytical reasoning for phonetic breakdowns and structured multi-page drills.'
  },
  {
    id: 'qwen',
    name: 'Alibaba Qwen (DashScope)',
    region: 'China',
    supportsNativeAudio: false,
    badge: 'Qwen Max / Plus',
    defaultModel: '',
    models: [],
    keyPlaceholder: 'sk-...',
    docsUrl: 'https://dashscope.console.aliyun.com/apiKey',
    description:
      'Alibaba Cloud Qwen series via DashScope International OpenAI-compatible endpoint.'
  },
  {
    id: 'kimi',
    name: 'Moonshot Kimi',
    region: 'China',
    supportsNativeAudio: false,
    badge: 'Long-Context Report',
    defaultModel: '',
    models: [],
    keyPlaceholder: 'sk-...',
    docsUrl: 'https://platform.moonshot.ai/',
    description:
      'Moonshot AI Kimi — excels at comprehensive, long-form 2–3 page training dossiers.'
  },
  {
    id: 'glm',
    name: 'Zhipu GLM (BigModel)',
    region: 'China',
    supportsNativeAudio: false,
    badge: 'GLM Series',
    defaultModel: '',
    models: [],
    keyPlaceholder: 'id.secret...',
    docsUrl: 'https://open.bigmodel.cn/usercenter/apikeys',
    description:
      'Zhipu AI GLM series via OpenAI-compatible API.'
  },
  {
    id: 'ollama',
    name: 'Local Ollama (On-Device)',
    region: 'Local',
    supportsNativeAudio: false,
    badge: 'Free & Private',
    defaultModel: 'llama3.2:latest',
    models: [],
    keyPlaceholder: 'No API key required',
    docsUrl: 'https://ollama.com',
    description:
      'Runs locally on your machine (http://localhost:5173 or start-local-app.bat). Zero API cost.'
  }
];

export function getLlmConfig() {
  try {
    const raw = localStorage.getItem(LLM_CONFIG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        providerId: parsed.providerId || 'ollama',
        models: parsed.models || {},
        apiKeys: parsed.apiKeys || {},
        fetchedModels: parsed.fetchedModels || {}
      };
    }
  } catch {
    // ignore
  }
  return {
    providerId: 'ollama',
    models: {},
    apiKeys: {},
    fetchedModels: {}
  };
}

export function saveLlmConfig(config) {
  try {
    localStorage.setItem(LLM_CONFIG_KEY, JSON.stringify(config));
  } catch {
    // ignore
  }
  return config;
}

export function getActiveLlmProvider() {
  const cfg = getLlmConfig();
  const provider = LLM_PROVIDERS.find((p) => p.id === cfg.providerId) || LLM_PROVIDERS[LLM_PROVIDERS.length - 1];
  const apiKey = (cfg.apiKeys && cfg.apiKeys[provider.id]) || '';
  const model = (cfg.models && cfg.models[provider.id]) || provider.defaultModel || '';
  const isCommercialConfigured =
    provider.id !== 'ollama' && apiKey.trim().length > 5 && Boolean(model.trim());
  return {
    provider,
    apiKey: apiKey.trim(),
    model: model.trim(),
    isCommercialConfigured
  };
}

async function requestViaProxy({ targetUrl, method = 'POST', headers = {}, body = undefined }) {
  const res = await fetch('/api/llm-proxy', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ targetUrl, method, headers, body })
  });
  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // non-json
  }
  if (!res.ok) {
    const msg =
      json?.error?.message ||
      json?.error ||
      json?.message ||
      `Provider returned HTTP ${res.status}`;
    throw new Error(msg);
  }
  return json;
}

async function postViaProxy(targetUrl, headers, body) {
  return requestViaProxy({ targetUrl, method: 'POST', headers, body });
}

function extractNumericVersion(id) {
  const match = String(id).match(/(\d+(?:\.\d+)?)/);
  return match ? parseFloat(match[1]) : 0;
}

/**
 * Authenticates the API key with the selected provider and fetches the live list
 * of available models from the provider's API.
 * Returns Array<{ id: string, label: string }>.
 */
export async function fetchAvailableModels(providerId, apiKey) {
  const trimmedKey = (apiKey || '').trim();

  // Local Ollama
  if (providerId === 'ollama') {
    const endpoints = ['/api/ollama/api/tags', 'http://127.0.0.1:11434/api/tags'];
    for (const url of endpoints) {
      try {
        const res = await fetch(url, {
          method: 'GET',
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(3000)
        });
        if (res.ok) {
          const data = await res.json();
          const list = (data.models || [])
            .map((m) => m.name)
            .filter(Boolean)
            .map((id) => ({ id, label: id }));
          if (list.length === 0) {
            throw new Error('Ollama is running, but no models are installed yet. Run: ollama pull llama3.2');
          }
          return list;
        }
      } catch (err) {
        if (err?.message?.includes('no models are installed')) throw err;
      }
    }
    throw new Error('Local Ollama is offline. Start Ollama on port 11434 first.');
  }

  if (!trimmedKey) {
    throw new Error('Please enter your API key first.');
  }

  // 1. Google Gemini — live models.list via v1beta
  if (providerId === 'gemini') {
    const data = await requestViaProxy({
      targetUrl: 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000',
      method: 'GET',
      headers: { 'x-goog-api-key': trimmedKey }
    });

    const rawModels = Array.isArray(data?.models) ? data.models : [];
    const usable = rawModels
      .filter((m) => {
        const methods = m.supportedGenerationMethods || [];
        return methods.includes('generateContent');
      })
      .map((m) => {
        const id = String(m.name || '').replace(/^models\//, '');
        const displayName = m.displayName && m.displayName !== id ? `${m.displayName} (${id})` : id;
        return { id, label: displayName };
      })
      .filter((m) => m.id);

    // Sort Gemini models first, highest version first, then alphabetically
    usable.sort((a, b) => {
      const aIsGemini = a.id.startsWith('gemini-') ? 1 : 0;
      const bIsGemini = b.id.startsWith('gemini-') ? 1 : 0;
      if (aIsGemini !== bIsGemini) return bIsGemini - aIsGemini;

      const verDiff = extractNumericVersion(b.id) - extractNumericVersion(a.id);
      if (verDiff !== 0) return verDiff;

      return a.id.localeCompare(b.id);
    });

    if (usable.length === 0) {
      throw new Error('Authenticated with Google Gemini, but no generateContent models were returned for this API key.');
    }
    return usable;
  }

  // 2. Anthropic Claude — live /v1/models
  if (providerId === 'claude') {
    const data = await requestViaProxy({
      targetUrl: 'https://api.anthropic.com/v1/models?limit=100',
      method: 'GET',
      headers: {
        'x-api-key': trimmedKey,
        'anthropic-version': '2023-06-01'
      }
    });
    const list = (Array.isArray(data?.data) ? data.data : [])
      .map((m) => ({
        id: m.id,
        label: m.display_name ? `${m.display_name} (${m.id})` : m.id
      }))
      .filter((m) => m.id);
    if (list.length === 0) {
      throw new Error('Authenticated with Anthropic, but no models were returned.');
    }
    return list;
  }

  // 3. OpenAI & OpenAI-compatible providers
  const modelsEndpointMap = {
    openai: 'https://api.openai.com/v1/models',
    grok: 'https://api.x.ai/v1/models',
    deepseek: 'https://api.deepseek.com/models',
    qwen: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1/models',
    kimi: 'https://api.moonshot.ai/v1/models',
    glm: 'https://open.bigmodel.cn/api/paas/v4/models'
  };

  const targetUrl = modelsEndpointMap[providerId];
  if (!targetUrl) {
    throw new Error(`Model listing is not configured for provider: ${providerId}`);
  }

  const data = await requestViaProxy({
    targetUrl,
    method: 'GET',
    headers: { Authorization: `Bearer ${trimmedKey}` }
  });

  let rawList = Array.isArray(data?.data) ? data.data : [];

  if (providerId === 'openai') {
    const excluded = /(embedding|whisper|tts-|dall-e|moderation|babbage|davinci|curie|ada|sora|transcribe|image)/i;
    const filtered = rawList.filter((m) => m.id && !excluded.test(m.id));
    if (filtered.length > 0) rawList = filtered;
    rawList.sort((a, b) => (b.created || 0) - (a.created || 0));
  } else {
    rawList.sort((a, b) => (b.created || 0) - (a.created || 0) || String(a.id).localeCompare(String(b.id)));
  }

  const list = rawList
    .map((m) => ({ id: m.id, label: m.id }))
    .filter((m) => m.id);

  if (list.length === 0) {
    throw new Error('API key authenticated, but no models were returned by the provider.');
  }
  return list;
}

/**
 * Unified text (and optional native audio) completion across all configured providers.
 * audioData: optional { base64: string, mimeType: string }
 */
export async function generateWithCommercialLlm({
  systemInstruction,
  userPrompt,
  audioData = null,
  maxTokens = 4096,
  temperature = 0.5,
  overrideConfig = null
}) {
  const active = overrideConfig || getActiveLlmProvider();
  const { provider, apiKey, model } = active;

  if (provider.id === 'ollama') {
    throw new Error('OLLAMA_SELECTED');
  }
  if (!apiKey) {
    throw new Error(`No API key saved for ${provider.name}. Open AI Brain Settings to add your key.`);
  }
  if (!model) {
    throw new Error(
      `No model selected for ${provider.name}. Open AI Brain Settings, authenticate your API key, and select an available model.`
    );
  }

  // 1. Google Gemini (Native Multimodal Audio + Text)
  if (provider.id === 'gemini') {
    const targetUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent`;

    const parts = [];
    if (audioData?.base64 && audioData?.mimeType) {
      parts.push({
        inline_data: {
          mime_type: audioData.mimeType,
          data: audioData.base64
        }
      });
    }
    parts.push({ text: userPrompt });

    const body = {
      system_instruction: systemInstruction
        ? { parts: [{ text: systemInstruction }] }
        : undefined,
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature,
        maxOutputTokens: maxTokens
      }
    };

    const data = await postViaProxy(targetUrl, { 'x-goog-api-key': apiKey }, body);
    const outText =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('\n')
        .trim() || '';
    if (!outText) throw new Error('Gemini returned an empty response.');
    return { text: outText, usedNativeAudio: Boolean(audioData?.base64) };
  }

  // 2. Anthropic Claude
  if (provider.id === 'claude') {
    const targetUrl = 'https://api.anthropic.com/v1/messages';
    const headers = {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    };
    const body = {
      model,
      max_tokens: maxTokens,
      temperature,
      system: systemInstruction || undefined,
      messages: [{ role: 'user', content: userPrompt }]
    };
    const data = await postViaProxy(targetUrl, headers, body);
    const outText =
      data?.content
        ?.map((c) => c.text || '')
        .join('\n')
        .trim() || '';
    if (!outText) throw new Error('Claude returned an empty response.');
    return { text: outText, usedNativeAudio: false };
  }

  // 3. OpenAI ChatGPT & OpenAI-Compatible Providers (Grok, DeepSeek, Qwen, Kimi, GLM)
  const endpointMap = {
    openai: 'https://api.openai.com/v1/chat/completions',
    grok: 'https://api.x.ai/v1/chat/completions',
    deepseek: 'https://api.deepseek.com/chat/completions',
    qwen: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions',
    kimi: 'https://api.moonshot.ai/v1/chat/completions',
    glm: 'https://open.bigmodel.cn/api/paas/v4/chat/completions'
  };

  const targetUrl = endpointMap[provider.id];
  if (!targetUrl) {
    throw new Error(`Unsupported provider: ${provider.id}`);
  }

  const headers = {
    Authorization: `Bearer ${apiKey}`
  };

  let userContent = userPrompt;
  let usedNativeAudio = false;

  // OpenAI gpt-4o-audio-preview supports wav/mp3 inline input_audio
  if (
    provider.id === 'openai' &&
    model.includes('audio') &&
    audioData?.base64 &&
    audioData?.mimeType &&
    (audioData.mimeType.includes('wav') || audioData.mimeType.includes('mp3') || audioData.mimeType.includes('mpeg'))
  ) {
    const format = audioData.mimeType.includes('wav') ? 'wav' : 'mp3';
    userContent = [
      { type: 'text', text: userPrompt },
      {
        type: 'input_audio',
        input_audio: {
          data: audioData.base64,
          format
        }
      }
    ];
    usedNativeAudio = true;
  }

  const messages = [];
  if (systemInstruction) {
    messages.push({ role: 'system', content: systemInstruction });
  }
  messages.push({ role: 'user', content: userContent });

  const body = {
    model,
    messages,
    temperature,
    max_tokens: maxTokens
  };

  const data = await postViaProxy(targetUrl, headers, body);
  const outText = data?.choices?.[0]?.message?.content?.trim() || '';
  if (!outText) throw new Error(`${provider.name} returned an empty response.`);
  return { text: outText, usedNativeAudio };
}

/**
 * Helper to convert a File/Blob into base64 for multimodal audio APIs
 */
export function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

/**
 * Builds the Australian Speech Pathologist 2–3 Page Clinical Articulation Report prompt
 */
export function buildAustralianSpeechPathologistPrompt({
  intendedText,
  spokenTranscript,
  candidateRole,
  focusArea,
  hasNativeAudio
}) {
  const systemInstruction = `You are a Senior Certified Practising Speech Pathologist (CPSP, Speech Pathology Australia — SPA) based in Sydney/Melbourne, Australia, specializing in Adult Executive Articulation, Accent Clarity (preserving natural identity while maximizing intelligibility in Australian corporate & boardroom environments), and Motor-Speech Mechanics.

Your mission: Deliver a thorough, deeply practical, **2 to 3 page (1,400–2,200 words)** Clinical Articulation Enhancement Report based strictly on the student's uploaded audio${
    hasNativeAudio ? ' (which you can directly hear in the attached audio clip)' : ' and transcript'
  }.

CRITICAL RULES:
1. Calibrate all phonetic guidance to **General Australian English (AusE)** standards (e.g., clear Australian vowel contrasts, non-rhotic linking /r/, crisp word-final plosives /t, d, k, p/, interdental /θ, ð/ ("th"), labiodental /v/ vs bilabial /w/, consonant clusters like /st, str, kst, sts/, and executive downward cadence without uptalk/High Rising Terminal).
2. Be warm, respectful, encouraging, and clinically precise — the goal is **clarity and executive authority, never erasing cultural identity**.
3. For EVERY mispronounced or unclear word identified, provide:
   - The word & Australian IPA pronunciation
   - What likely happened acoustically/mechanically
   - **Exact Mouth Movement Mechanics**: Lip shape, Tongue tip/blade/back placement (alveolar ridge, upper teeth, hard/soft palate), Jaw opening, and Voicing/Breath support.
4. Structure the report into **3 Clear Pages** using clean Markdown headers ("## Page 1: ...", "## Page 2: ...", "## Page 3: ...") so the student can read, study, or print it as a 2–3 page clinical workbook.`;

  const userPrompt = `Please conduct an **Australian Region Speech Pathologist Review & Articulation Enhancement Report** for this student.

- **Student Executive Context:** ${candidateRole || 'Senior Technology & Cyber Security Executive (Australia)'}
- **Requested Clinical Focus:** ${focusArea || 'Comprehensive Australian Executive Clarity, Pronunciation & Mouth Mechanics'}
- **Audio Attached Directly:** ${hasNativeAudio ? 'YES — listen closely to every phoneme, vowel, consonant ending, syllable stress, and pacing shift in the audio.' : 'NO — analyze the spoken transcript & intended reference text below closely for likely phonetic/articulatory breakdown patterns.'}

### Intended Script / Reference Text (if provided):
${intendedText ? `"${intendedText}"` : '(Free-form spontaneous speaking sample — no fixed script provided.)'}

### Spoken Transcript / Student Notes:
${spokenTranscript ? `"${spokenTranscript}"` : '(Rely directly on the attached audio recording.)'}

---

Generate the complete **3-Page Clinical Articulation Workbook** with these exact sections:

## Page 1: Clinical Diagnostic & Mispronounced Word Audit
1. **Executive Clarity Scorecard (AusE Standard):** Rate 1–10 with concise clinical rationale across: Consonant Precision, Vowel Clarity (AusE), Word-Final Completion, Syllable Stress & Rhythm, and Breath/Pacing Control.
2. **Identified Words & Phoneme Breakdown Table:** Markdown table listing **6–10 specific words** from the sample (or highest-risk executive words in the passage) with columns: Word | Target AusE IPA | Observed / Likely Issue | Priority Fix.
3. **Top 3 Root Articulatory Habits Holding Back Clarity:** Explain the underlying motor-speech patterns (e.g., tight jaw, lazy lip rounding, dropped final -t/-d/-s, or rushed consonant clusters).

## Page 2: Exact Mouth Movement Mechanics (Lips, Tongue, Jaw & Breath)
For the student's **Top 5 Target Sounds / Words**, teach the exact physical choreography:
- **Step-by-Step Mouth Choreography:**
  - **Lips:** exact shape (rounded, spread, light teeth-to-lower-lip contact, etc.)
  - **Tongue:** exact contact point (alveolar ridge behind top teeth, between teeth for /θ/, tongue dorsum, etc.)
  - **Jaw & Throat:** exact opening width and larynx relaxation cue
  - **Mirror Self-Check:** what the student should *see* and *feel* when doing it right
  - **3-Step Progression:** Isolated Sound → Target Word (5x slow) → Australian Boardroom Sentence.

## Page 3: Personalized 7-Day Australian Articulation Enhancement Plan
1. **Custom Precision Tongue-Twister & Minimal-Pair Drills:** 6 bespoke minimal pairs (e.g., *vest/west*, *think/sink*, *worked/work*) and 3 custom executive articulation sentences built directly from the student's trouble words.
2. **Australian Boardroom Cadence & Intonation Tips:** Specific guidance on eliminating Australian High Rising Terminal (uptalk) on key decisions, hitting Level 5 volume, and using 2-second strategic pauses.
3. **7-Day 5-Minute Practice Schedule:** Day 1 through Day 7 concrete micro-drills so this single audio review powers a full week of measurable vocal improvement.`;

  return { systemInstruction, userPrompt };
}
