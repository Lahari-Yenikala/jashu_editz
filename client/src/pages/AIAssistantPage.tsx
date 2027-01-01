import { useState } from 'react';
import { Sparkles, Copy, RefreshCw, Loader2, Check } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { useToastStore } from '@/stores/toastStore';
import { PROJECT_CATEGORIES } from '@shared/types/index';

type ToolId = 'caption' | 'hashtags' | 'title' | 'hook' | 'script' | 'improve-content';

const TOOLS: { id: ToolId; label: string }[] = [
  { id: 'caption', label: 'Captions' },
  { id: 'hashtags', label: 'Hashtags' },
  { id: 'title', label: 'Video Titles' },
  { id: 'hook', label: 'Opening Hooks' },
  { id: 'script', label: '30s Script' },
  { id: 'improve-content', label: 'Improve Content' },
];

export function AIAssistantPage() {
  const { addToast } = useToastStore();
  const [tool, setTool] = useState<ToolId>('caption');
  const [topic, setTopic] = useState('');
  const [category, setCategory] = useState<string>('Lifestyle');
  const [tone, setTone] = useState('Cinematic & Engaging');
  const [platform, setPlatform] = useState('Instagram Reels');
  const [language, setLanguage] = useState('English');
  const [additionalInstructions, setAdditionalInstructions] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const generate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (topic.trim().length < 3) {
      addToast({ title: 'Topic required', message: 'Describe your video topic first.', type: 'error' });
      return;
    }
    setLoading(true);
    try {
      const res = await apiRequest<{ type: string; output: any }>(`/api/ai/${tool}`, {
        method: 'POST',
        body: JSON.stringify({
          topic,
          category,
          tone,
          platform,
          language,
          additionalInstructions,
        }),
      });
      setResult(res.output);
    } catch (err: any) {
      addToast({
        title: 'AI Generation Unavailable',
        message: err.message || 'Could not generate content.',
        type: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const copyText = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    addToast({ title: 'Copied to clipboard', type: 'success' });
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
          <Sparkles className="w-7 h-7 text-violet-400" /> Gemini AI Creative Studio
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Generate captions, hashtags, titles, hooks, scripts, and editing improvements for your Reels & Shorts.
        </p>
      </div>

      {/* Tool Selector */}
      <div className="flex flex-wrap gap-2">
        {TOOLS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTool(t.id);
              setResult(null);
            }}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition-all ${
              tool === t.id
                ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-lg shadow-violet-600/20'
                : 'border border-zinc-800 bg-[#11111a] text-zinc-300 hover:border-violet-500/50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form */}
        <form
          onSubmit={generate}
          className="lg:col-span-5 rounded-2xl border border-zinc-800 bg-[#11111a] p-6 space-y-4 h-fit"
        >
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">Video Topic</label>
            <textarea
              rows={3}
              required
              minLength={3}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Solo sunrise hike in the Western Ghats with drone shots"
              className="w-full rounded-xl border border-zinc-700 bg-[#0a0a10] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-[#0a0a10] px-3 py-2 text-sm text-white"
              >
                {PROJECT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Platform</label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-[#0a0a10] px-3 py-2 text-sm text-white"
              >
                <option value="Instagram Reels">Instagram Reels</option>
                <option value="YouTube Shorts">YouTube Shorts</option>
                <option value="TikTok">TikTok</option>
                <option value="General">General</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Tone</label>
              <input
                type="text"
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-[#0a0a10] px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">Language</label>
              <input
                type="text"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-[#0a0a10] px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Additional Instructions (Optional)
            </label>
            <input
              type="text"
              value={additionalInstructions}
              onChange={(e) => setAdditionalInstructions(e.target.value)}
              placeholder="e.g. Keep it under 15 words with a strong CTA"
              className="w-full rounded-xl border border-zinc-700 bg-[#0a0a10] px-3.5 py-2 text-sm text-white"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 disabled:opacity-60"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading ? 'Generating...' : 'Generate with AI'}
          </button>
        </form>

        {/* Results */}
        <div className="lg:col-span-7 rounded-2xl border border-zinc-800 bg-[#11111a] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-white">Generated Output</h2>
            {result && (
              <button
                type="button"
                onClick={() => generate()}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-white"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Regenerate
              </button>
            )}
          </div>

          {!result ? (
            <div className="py-16 text-center text-sm text-zinc-500">
              Fill out your video topic and click Generate with AI to see results.
            </div>
          ) : (
            <div className="space-y-3">
              {result.captions &&
                result.captions.map((c: { text: string; tone: string }, i: number) => (
                  <div key={i} className="rounded-xl border border-zinc-800 bg-[#0a0a10] p-4 flex justify-between gap-3">
                    <div>
                      <p className="text-sm text-white">{c.text}</p>
                      <span className="mt-1 inline-block text-[11px] text-violet-400">Tone: {c.tone}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyText(c.text, `cap-${i}`)}
                      className="p-2 rounded-lg text-zinc-400 hover:text-white shrink-0 h-fit"
                      aria-label="Copy caption"
                    >
                      {copiedKey === `cap-${i}` ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                ))}

              {result.hashtags && (
                <div className="rounded-xl border border-zinc-800 bg-[#0a0a10] p-4 space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {result.hashtags.map((h: string, i: number) => (
                      <span key={i} className="rounded-lg bg-violet-600/20 border border-violet-500/30 px-2.5 py-1 text-xs text-violet-200">
                        {h}
                      </span>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(result.hashtags.join(' '), 'tags')}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-400 hover:text-violet-300"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy All Hashtags
                  </button>
                </div>
              )}

              {(result.titles || result.hooks) &&
                (result.titles || result.hooks).map((item: string, i: number) => (
                  <div key={i} className="rounded-xl border border-zinc-800 bg-[#0a0a10] p-3.5 flex items-center justify-between gap-3">
                    <p className="text-sm text-white">{item}</p>
                    <button
                      type="button"
                      onClick={() => copyText(item, `item-${i}`)}
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-white"
                      aria-label="Copy item"
                    >
                      {copiedKey === `item-${i}` ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                ))}

              {result.scenes && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-white">{result.title}</h3>
                    <span className="text-xs text-zinc-400">{result.duration_seconds}s</span>
                  </div>
                  {result.scenes.map((s: any) => (
                    <div key={s.scene_number} className="rounded-xl border border-zinc-800 bg-[#0a0a10] p-3.5 space-y-1 text-xs">
                      <div className="font-semibold text-violet-300">
                        Scene {s.scene_number} ({s.duration_seconds}s)
                      </div>
                      <p className="text-zinc-300"><strong>Visual:</strong> {s.visual_description}</p>
                      <p className="text-zinc-300"><strong>Voiceover:</strong> {s.voiceover}</p>
                      <p className="text-zinc-400"><strong>On-Screen Text:</strong> {s.on_screen_text}</p>
                    </div>
                  ))}
                </div>
              )}

              {result.suggestions &&
                result.suggestions.map((s: { category: string; suggestion: string }, i: number) => (
                  <div key={i} className="rounded-xl border border-zinc-800 bg-[#0a0a10] p-3.5">
                    <span className="text-xs font-semibold text-blue-400">{s.category}</span>
                    <p className="text-sm text-zinc-200 mt-1">{s.suggestion}</p>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
