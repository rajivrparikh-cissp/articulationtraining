import React, { useState, useEffect } from 'react';
import {
  X,
  Key,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  Eye,
  EyeOff,
  ExternalLink,
  Volume2,
  Sparkles,
  Loader2,
  ShieldCheck,
  RefreshCw
} from 'lucide-react';
import {
  LLM_PROVIDERS,
  getLlmConfig,
  saveLlmConfig,
  fetchAvailableModels,
  generateWithCommercialLlm
} from '../utils/llmClient';

export default function LlmSettingsModal({ isOpen, onClose, onConfigSaved }) {
  const [config, setConfig] = useState(() => getLlmConfig());
  const [showKey, setShowKey] = useState(false);
  const [authenticating, setAuthenticating] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null); // { ok: boolean, message: string }

  useEffect(() => {
    if (isOpen) {
      setConfig(getLlmConfig());
      setTestResult(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const selectedProvider =
    LLM_PROVIDERS.find((p) => p.id === config.providerId) || LLM_PROVIDERS[0];
  const currentApiKey = config.apiKeys?.[selectedProvider.id] || '';
  const availableModels = Array.isArray(config.fetchedModels?.[selectedProvider.id])
    ? config.fetchedModels[selectedProvider.id]
    : [];
  const rawSavedModel = config.models?.[selectedProvider.id] || '';
  const isSavedModelInList = availableModels.some((m) => m.id === rawSavedModel);
  const currentModel = isSavedModelInList
    ? rawSavedModel
    : selectedProvider.id === 'ollama' && availableModels.length === 0
      ? selectedProvider.defaultModel
      : '';

  const handleSelectProvider = (providerId) => {
    setConfig((prev) => ({ ...prev, providerId }));
    setTestResult(null);
  };

  const handleKeyChange = (val) => {
    setConfig((prev) => ({
      ...prev,
      apiKeys: { ...(prev.apiKeys || {}), [selectedProvider.id]: val },
      // Clear cached models & model selection when the API key changes so user authenticates the new key
      fetchedModels: { ...(prev.fetchedModels || {}), [selectedProvider.id]: [] },
      models: { ...(prev.models || {}), [selectedProvider.id]: '' }
    }));
    setTestResult(null);
  };

  const handleModelChange = (val) => {
    setConfig((prev) => ({
      ...prev,
      models: { ...(prev.models || {}), [selectedProvider.id]: val }
    }));
    setTestResult(null);
  };

  const handleAuthenticateAndLoadModels = async () => {
    setTestResult(null);
    if (selectedProvider.id !== 'ollama' && !currentApiKey.trim()) {
      setTestResult({
        ok: false,
        message: `Please paste your ${selectedProvider.name} API key first.`
      });
      return;
    }

    setAuthenticating(true);
    try {
      const models = await fetchAvailableModels(selectedProvider.id, currentApiKey.trim());
      const existingValid = models.some((m) => m.id === rawSavedModel) ? rawSavedModel : '';
      const updatedConfig = {
        ...config,
        apiKeys:
          selectedProvider.id === 'ollama'
            ? config.apiKeys
            : { ...(config.apiKeys || {}), [selectedProvider.id]: currentApiKey.trim() },
        fetchedModels: {
          ...(config.fetchedModels || {}),
          [selectedProvider.id]: models
        },
        models: {
          ...(config.models || {}),
          [selectedProvider.id]: existingValid
        }
      };
      setConfig(updatedConfig);
      saveLlmConfig(updatedConfig);
      setTestResult({
        ok: true,
        message: existingValid
          ? `Authenticated with ${selectedProvider.name}. Loaded ${models.length} available models (selected: ${existingValid}).`
          : `Authenticated with ${selectedProvider.name}! Loaded ${models.length} available models — select your preferred model below.`
      });
    } catch (err) {
      setTestResult({
        ok: false,
        message: err?.message || `Authentication failed for ${selectedProvider.name}. Check your API key.`
      });
    } finally {
      setAuthenticating(false);
    }
  };

  const handleSave = () => {
    if (selectedProvider.id !== 'ollama') {
      if (!currentApiKey.trim()) {
        setTestResult({
          ok: false,
          message: `Please enter your ${selectedProvider.name} API key and authenticate to load available models.`
        });
        return;
      }
      if (availableModels.length === 0) {
        setTestResult({
          ok: false,
          message: `Click "Authenticate & Load Models" first to verify your API key and fetch the available ${selectedProvider.name} models.`
        });
        return;
      }
      if (!currentModel) {
        setTestResult({
          ok: false,
          message: `Please select a model from the available ${selectedProvider.name} models list before saving.`
        });
        return;
      }
    }

    const finalConfig = {
      ...config,
      models: {
        ...(config.models || {}),
        [selectedProvider.id]: currentModel || selectedProvider.defaultModel
      }
    };
    saveLlmConfig(finalConfig);
    if (onConfigSaved) onConfigSaved(finalConfig);
    onClose();
  };

  const handleTestConnection = async () => {
    setTestResult(null);
    if (selectedProvider.id === 'ollama') {
      await handleAuthenticateAndLoadModels();
      return;
    }
    if (!currentApiKey.trim()) {
      setTestResult({ ok: false, message: `Please paste your ${selectedProvider.name} API key first.` });
      return;
    }
    if (availableModels.length === 0) {
      await handleAuthenticateAndLoadModels();
      return;
    }
    if (!currentModel) {
      setTestResult({
        ok: false,
        message: 'Please select a model from the available models dropdown first.'
      });
      return;
    }

    setTesting(true);
    try {
      const { text } = await generateWithCommercialLlm({
        systemInstruction: 'Respond in 8 words or fewer.',
        userPrompt: 'Say: Connection verified for Australian Speech Pathology Coaching.',
        maxTokens: 40,
        temperature: 0.1,
        overrideConfig: {
          provider: selectedProvider,
          apiKey: currentApiKey.trim(),
          model: currentModel,
          isCommercialConfigured: true
        }
      });
      saveLlmConfig(config);
      if (onConfigSaved) onConfigSaved(config);
      setTestResult({
        ok: true,
        message: `Connected to ${selectedProvider.name} (${currentModel}): “${text.slice(0, 90)}”`
      });
    } catch (err) {
      setTestResult({
        ok: false,
        message: err?.message || 'Connection failed. Check your API key and quota.'
      });
    } finally {
      setTesting(false);
    }
  };

  const globalProviders = LLM_PROVIDERS.filter((p) => p.region === 'Global');
  const chinaProviders = LLM_PROVIDERS.filter((p) => p.region === 'China');
  const localProviders = LLM_PROVIDERS.filter((p) => p.region === 'Local');

  const renderProviderButton = (p) => {
    const active = p.id === selectedProvider.id;
    const hasConfigured =
      p.id === 'ollama' ||
      (Boolean(config.apiKeys?.[p.id]?.trim()) && Boolean(config.models?.[p.id]?.trim()));
    return (
      <button
        key={p.id}
        onClick={() => handleSelectProvider(p.id)}
        className={`min-h-[56px] p-3 rounded-2xl text-left border-2 transition-all cursor-pointer flex flex-col justify-between ${
          active
            ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md'
            : 'bg-slate-950/80 text-slate-200 border-slate-800 hover:border-slate-600'
        }`}
      >
        <div className="flex items-center justify-between gap-1.5">
          <span className="text-xs font-extrabold truncate">{p.name}</span>
          {hasConfigured && (
            <CheckCircle2
              className={`w-3.5 h-3.5 flex-shrink-0 ${active ? 'text-slate-950' : 'text-emerald-400'}`}
            />
          )}
        </div>
        <div className="flex items-center space-x-1.5 mt-1">
          <span
            className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
              active ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-900 text-amber-300'
            }`}
          >
            {p.badge}
          </span>
          {p.supportsNativeAudio && (
            <Volume2 className={`w-3 h-3 ${active ? 'text-slate-950' : 'text-emerald-400'}`} title="Native Audio Listening" />
          )}
        </div>
      </button>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border-2 border-slate-700 rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl relative my-8 space-y-6">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          aria-label="Close AI Brain Settings"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-start space-x-3 pr-10">
          <div className="p-3 rounded-2xl bg-amber-400/15 border border-amber-400/30 text-amber-400 flex-shrink-0">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white font-display">
              AI Brain &amp; Commercial LLM API Keys
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Connect Google Gemini, OpenAI ChatGPT, Anthropic Claude, xAI Grok, DeepSeek, Qwen, Kimi, or Zhipu GLM—or stay on Local Ollama.
            </p>
          </div>
        </div>

        {/* Provider Groups */}
        <div className="space-y-4">
          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-amber-400 mb-2">
              Global Commercial LLMs (Gemini &amp; OpenAI Support Direct Audio Listening)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {globalProviders.map(renderProviderButton)}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-amber-400 mb-2">
              Leading Chinese LLMs (DeepSeek • Alibaba Qwen • Moonshot Kimi • Zhipu GLM)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {chinaProviders.map(renderProviderButton)}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
              Local On-Device Fallback
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {localProviders.map(renderProviderButton)}
            </div>
          </div>
        </div>

        {/* Selected Provider Configuration Panel */}
        <div className="p-5 rounded-2xl bg-slate-950/75 border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center space-x-2">
                <span>{selectedProvider.name}</span>
                {selectedProvider.supportsNativeAudio && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-black uppercase">
                    Native Audio Listening ✓
                  </span>
                )}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">{selectedProvider.description}</p>
            </div>
            <a
              href={selectedProvider.docsUrl}
              target="_blank"
              rel="noreferrer"
              className="text-xs font-bold text-amber-400 hover:underline flex items-center space-x-1 flex-shrink-0"
            >
              <span>Get API Key</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Step 1: API Key & Authenticate */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300 flex items-center space-x-1.5">
              <Key className="w-3.5 h-3.5 text-amber-400" />
              <span>
                {selectedProvider.id === 'ollama'
                  ? 'Step 1: Connect to Local Ollama'
                  : 'Step 1: Enter API Key & Authenticate (Stored Locally in Your Browser)'}
              </span>
            </label>
            <div className="flex flex-col sm:flex-row gap-2.5">
              {selectedProvider.id === 'ollama' ? (
                <div className="flex-1 min-h-[48px] px-3.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 text-xs flex items-center">
                  No API key needed for Local Ollama (http://127.0.0.1:11434)
                </div>
              ) : (
                <div className="relative flex-1">
                  <input
                    type={showKey ? 'text' : 'password'}
                    value={currentApiKey}
                    onChange={(e) => handleKeyChange(e.target.value)}
                    placeholder={selectedProvider.keyPlaceholder}
                    className="w-full min-h-[48px] pl-3.5 pr-11 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-mono"
                    autoComplete="off"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-white cursor-pointer"
                    aria-label={showKey ? 'Hide API key' : 'Show API key'}
                  >
                    {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleAuthenticateAndLoadModels}
                disabled={authenticating || (selectedProvider.id !== 'ollama' && !currentApiKey.trim())}
                className="min-h-[48px] px-4 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/40 text-amber-300 text-xs font-extrabold flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed flex-shrink-0"
              >
                {authenticating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : availableModels.length > 0 ? (
                  <RefreshCw className="w-4 h-4" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>
                  {authenticating
                    ? 'Authenticating...'
                    : availableModels.length > 0
                      ? 'Refresh Models'
                      : selectedProvider.id === 'ollama'
                        ? 'Load Installed Models'
                        : 'Authenticate & Load Models'}
                </span>
              </button>
            </div>
          </div>

          {/* Step 2: Live Model Selector (only populated after API authentication) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-300 block">
                Step 2: Select Available Model
              </label>
              {availableModels.length > 0 && (
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  {availableModels.length} live models found
                </span>
              )}
            </div>

            {availableModels.length > 0 ? (
              <select
                value={currentModel}
                onChange={(e) => handleModelChange(e.target.value)}
                className="w-full min-h-[48px] px-3.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-bold"
              >
                <option value="">— Select an available {selectedProvider.name} model —</option>
                {availableModels.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            ) : (
              <div className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl bg-slate-900/70 border border-dashed border-slate-700 text-slate-400 text-xs flex items-center">
                {selectedProvider.id === 'ollama'
                  ? `Default fallback: ${selectedProvider.defaultModel} (click "Load Installed Models" to list your local Ollama models)`
                  : `Authenticate your ${selectedProvider.name} API key above to fetch the live list of available models for your account.`}
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2 text-[11px] text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span>
              Privacy Guarantee: Your API key is stored only in your browser’s <code>localStorage</code> and sent directly to the official provider endpoint—never logged or saved on any server.
            </span>
          </div>

          {testResult && (
            <div
              className={`p-3 rounded-xl border text-xs font-semibold flex items-start space-x-2 ${
                testResult.ok
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-rose-950/40 border-rose-500/50 text-rose-200'
              }`}
            >
              {testResult.ok ? (
                <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              )}
              <span>{testResult.message}</span>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            onClick={handleTestConnection}
            disabled={testing || authenticating || (selectedProvider.id !== 'ollama' && !currentModel)}
            className="min-h-[52px] px-4 rounded-2xl bg-slate-950 hover:bg-slate-800 border-2 border-slate-700 text-slate-200 text-xs font-bold flex items-center space-x-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {testing ? <Loader2 className="w-4 h-4 animate-spin text-amber-400" /> : <Sparkles className="w-4 h-4 text-amber-400" />}
            <span>{testing ? 'Testing Model...' : 'Test Selected Model'}</span>
          </button>

          <button
            onClick={handleSave}
            className="min-h-[52px] px-6 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs flex items-center space-x-2 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Save &amp; Activate {selectedProvider.name}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
