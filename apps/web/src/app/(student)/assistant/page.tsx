"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "framer-motion";
import { Bot, Cpu, Mic, MicOff, Send, Sparkles, Volume2, VolumeX } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DishCard } from "@/components/ui/dish-card";
import { Input } from "@/components/ui/input";
import { VendorCard } from "@/components/ui/vendor-card";
import { getEligibleVendors } from "@/lib/services/policy-engine";
import { useCampusStore } from "@/stores/campus-store";

const SUGGESTED_PROMPTS = [
  "Find biryani under ₹150",
  "I have only 20 minutes before class",
  "Suggest a healthy lunch",
  "Which canteen has the shortest queue?",
  "Find food near my hostel",
  "Help me find two people to order with",
  "Start a group order for pizza",
  "Find vegetarian food under ₹100",
];

interface SpeechRecLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export default function AssistantPage() {
  const campuses = useCampusStore((s) => s.campuses);
  const selectedCampusId = useCampusStore((s) => s.selectedCampusId);
  const selectedZoneId = useCampusStore((s) => s.selectedZoneId);
  const vendors = useCampusStore((s) => s.vendors);
  const menuItems = useCampusStore((s) => s.menuItems);
  const assistantMessages = useCampusStore((s) => s.assistantMessages);
  const sendAssistantPrompt = useCampusStore((s) => s.sendAssistantPrompt);

  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(false);
  const recognitionRef = useRef<SpeechRecLike | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const speechSupported = useSyncExternalStore(
    () => () => {},
    () => {
      const w = window as unknown as {
        SpeechRecognition?: new () => SpeechRecLike;
        webkitSpeechRecognition?: new () => SpeechRecLike;
      };
      return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
    },
    () => false
  );

  const campus = campuses.find((c) => c.id === selectedCampusId) ?? campuses[0]!;
  const zone = campus.zones.find((z) => z.id === selectedZoneId) ?? campus.zones[0];
  const eligibleVendors = getEligibleVendors(vendors, campus);
  const vendorMap = new Map(eligibleVendors.map((v) => [v.id, v]));
  const itemMap = new Map(menuItems.map((m) => [m.id, m]));

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [assistantMessages.length, isThinking]);

  const handleSend = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isThinking) return;
    setInput("");
    setIsThinking(true);
    setTimeout(() => {
      sendAssistantPrompt(trimmed);
      setIsThinking(false);
      if (ttsEnabled && typeof window !== "undefined" && "speechSynthesis" in window) {
        const latest = useCampusStore.getState().assistantMessages.at(-1);
        if (latest?.sender === "assistant") {
          window.speechSynthesis.cancel();
          window.speechSynthesis.speak(new SpeechSynthesisUtterance(latest.text));
        }
      }
    }, 320);
  };

  const toggleVoice = () => {
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecLike;
      webkitSpeechRecognition?: new () => SpeechRecLike;
    };
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!Ctor) {
      toast.info("Browser voice input is unavailable here — please type or click a prompt.");
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const rec = new Ctor();
    rec.lang = "en-IN";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript;
      if (transcript) {
        handleSend(transcript);
      }
    };
    rec.onerror = () => {
      setIsListening(false);
      toast.error("Voice capture could not complete — type your request instead.");
    };
    rec.onend = () => setIsListening(false);
    recognitionRef.current = rec;
    setIsListening(true);
    rec.start();
  };

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="accent">
              <Sparkles aria-hidden="true" className="size-3.5" />
              LOCAL DETERMINISTIC DEMO ENGINE
            </Badge>
            <Badge variant="neutral">
              {campus.shortName} · {campus.operatingMode.toUpperCase()} MODE
            </Badge>
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold text-ink-primary sm:text-4xl">
            AI Campus Food Assistant
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Grounded in current demo menus, stock, queue wait times, and your active campus policy.
          </p>
        </div>

        <Button variant="outline" size="sm" asChild>
          <Link href="/integrations">
            <Cpu aria-hidden="true" className="size-4" />
            Inspect MCP Tool Calls
          </Link>
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Expressive AI Orb & Voice State */}
        <Card className="flex flex-col justify-between gap-6 lg:col-span-4">
          <div className="flex flex-col items-center pt-4 text-center">
            {/* Expressive animated AI orb */}
            <div className="relative flex size-44 items-center justify-center">
              <motion.div
                animate={
                  isThinking || isListening
                    ? { scale: [1, 1.12, 1], opacity: [0.35, 0.7, 0.35] }
                    : { scale: [1, 1.05, 1], opacity: [0.25, 0.4, 0.25] }
                }
                transition={{
                  duration: isThinking ? 1.2 : 3.2,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="absolute inset-0 rounded-full bg-gradient-to-tr from-brand-primary via-brand-secondary to-amber-300 blur-xl"
              />
              <motion.div
                animate={
                  isListening
                    ? { scale: [1, 1.06, 0.97, 1] }
                    : isThinking
                      ? { rotate: 360 }
                      : { scale: [1, 1.02, 1] }
                }
                transition={{ duration: isThinking ? 3 : 4, repeat: Infinity, ease: "linear" }}
                className="relative flex size-32 items-center justify-center rounded-full border border-white/40 bg-gradient-to-br from-brand-primary via-orange-500 to-amber-400 text-white shadow-lg"
              >
                <Bot aria-hidden="true" className="size-11" />
              </motion.div>
            </div>

            <h2 className="mt-4 font-display text-lg font-bold text-ink-primary">
              {isListening
                ? "Listening via Browser Speech API..."
                : isThinking
                  ? "Checking Campus Menus & Queues..."
                  : "Campus Copilot Ready"}
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Context: {campus.name} · {zone?.name}
            </p>

            {/* Waveform Bars */}
            <div aria-hidden="true" className="mt-4 flex h-8 items-center gap-1">
              {[0.4, 0.8, 0.55, 1, 0.65, 0.9, 0.5, 0.75, 0.45].map((h, i) => (
                <motion.span
                  key={i}
                  animate={{
                    scaleY: isListening || isThinking ? [0.35, h, 0.35] : [0.35, 0.45, 0.35],
                  }}
                  transition={{
                    duration: isListening || isThinking ? 0.7 : 2.2,
                    repeat: Infinity,
                    delay: i * 0.08,
                  }}
                  className="h-7 w-1.5 origin-center rounded-full bg-brand-primary/80"
                />
              ))}
            </div>

            {/* Voice Controls */}
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <Button
                size="sm"
                variant={isListening ? "primary" : "secondary"}
                onClick={toggleVoice}
              >
                {isListening ? (
                  <MicOff aria-hidden="true" className="size-4" />
                ) : (
                  <Mic aria-hidden="true" className="size-4" />
                )}
                {isListening
                  ? "Stop Listening"
                  : speechSupported
                    ? "Speak Prompt"
                    : "Voice Unavailable"}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setTtsEnabled((v) => !v)}
                aria-pressed={ttsEnabled}
              >
                {ttsEnabled ? (
                  <Volume2 aria-hidden="true" className="size-4 text-brand-primary" />
                ) : (
                  <VolumeX aria-hidden="true" className="size-4" />
                )}
                {ttsEnabled ? "Voice Reply On" : "Voice Reply Off"}
              </Button>
            </div>
            {!speechSupported ? (
              <p className="mt-2 text-[11px] text-ink-muted">
                Browser speech recognition unavailable in this environment — text prompts work
                fully.
              </p>
            ) : null}
          </div>

          <div className="space-y-2 border-t border-border-subtle pt-4">
            <p className="text-xs font-semibold text-ink-secondary uppercase">Try Asking</p>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_PROMPTS.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => handleSend(p)}
                  className="rounded-lg border border-border-subtle bg-surface-subtle/60 px-2.5 py-1.5 text-left text-xs font-medium text-ink-primary transition-colors hover:border-brand-primary hover:bg-brand-tint/50"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* Right: Conversational Thread & Grounded Cards */}
        <Card className="flex h-[680px] flex-col p-0 lg:col-span-8">
          <div className="flex items-center justify-between border-b border-border-subtle px-5 py-3.5">
            <div className="flex items-center gap-2">
              <span className="size-2.5 rounded-full bg-status-success" />
              <span className="text-sm font-semibold text-ink-primary">
                Grounded Assistant Thread
              </span>
            </div>
            <Badge variant="warning" className="text-[10px]">
              SIMULATED TOOL RESPONSES
            </Badge>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto p-5">
            {assistantMessages.map((msg) => {
              const isUser = msg.sender === "user";
              const recItems = (msg.recommendedItemIds ?? [])
                .map((id) => itemMap.get(id))
                .filter((x): x is NonNullable<typeof x> => Boolean(x));
              const recVendors = (msg.recommendedVendorIds ?? [])
                .map((id) => vendorMap.get(id))
                .filter((x): x is NonNullable<typeof x> => Boolean(x));

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col gap-3 ${isUser ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm ${
                      isUser
                        ? "bg-brand-primary text-brand-primary-foreground"
                        : "border border-border-subtle bg-surface-subtle/60 text-ink-primary"
                    }`}
                  >
                    {msg.toolTrace ? (
                      <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] text-brand-primary uppercase">
                        <Cpu aria-hidden="true" className="size-3" />
                        SIMULATED TOOL: {msg.toolTrace.tool} ({msg.toolTrace.latencyMs}ms)
                      </div>
                    ) : null}
                    <p className="leading-relaxed">{msg.text}</p>

                    {msg.suggestedActions && msg.suggestedActions.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {msg.suggestedActions.map((act) => (
                          <Button key={act.href + act.label} size="sm" variant="secondary" asChild>
                            <Link href={act.href}>{act.label}</Link>
                          </Button>
                        ))}
                      </div>
                    ) : null}
                  </div>

                  {recItems.length > 0 ? (
                    <div className="grid w-full gap-3 sm:grid-cols-2">
                      {recItems.map((item) => (
                        <DishCard
                          key={item.id}
                          item={item}
                          vendor={vendorMap.get(item.vendorId)}
                          compact
                        />
                      ))}
                    </div>
                  ) : null}

                  {recVendors.length > 0 ? (
                    <div className="grid w-full gap-3 sm:grid-cols-2">
                      {recVendors.map((v) => (
                        <VendorCard key={v.id} vendor={v} campus={campus} />
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}

            {isThinking ? (
              <div
                role="status"
                className="inline-flex items-center gap-2 rounded-2xl border border-border-subtle bg-surface-subtle px-4 py-2.5 text-xs text-ink-muted"
              >
                <span className="size-2 rounded-full bg-brand-primary motion-safe:animate-pulse" />
                Querying campus policy, menu stock, and vendor queues...
              </div>
            ) : null}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="flex items-center gap-2 border-t border-border-subtle p-4"
          >
            <Input
              aria-label="Ask the campus food assistant"
              placeholder="Ask e.g. 'Find biryani under ₹150' or 'I have 20 mins before class'..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <Button type="submit" disabled={!input.trim() || isThinking}>
              <Send aria-hidden="true" className="size-4" />
              <span className="hidden sm:inline">Send</span>
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
