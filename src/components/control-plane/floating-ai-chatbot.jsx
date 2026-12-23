"use client";

import { useState } from "react";
import Link from "next/link";
import { Bot, MessageSquare, Send, Sparkles, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { controlPlaneApi } from "@/services/control-plane-api";

const STARTER_CHIPS = [
  "Compare Free, Bronze, Silver, and Gold plans",
  "How does regional data residency (IN-DPDP / TH-PDPA / EU-GDPR) work?",
  "Do you support Entra ID SSO and SCIM 2.0?",
];

export default function FloatingAiChatbot({ routeContext = "/signup" }) {
  const [open, setOpen] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage(text) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: "user", text: trimmed }]);
    setInput("");
    setLoading(true);
    try {
      const res = await controlPlaneApi.portalChat({
        conversationId,
        message: trimmed,
        locale: "en",
        routeContext,
        currencyCode: "USD",
      });
      setConversationId(res.conversationId);
      setMessages((prev) => [
        ...prev,
        {
          id: res.messageId,
          role: "assistant",
          text: res.reply,
          citations: res.citations || [],
          ctaActions: res.ctaActions || [],
          feedback: null,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { id: `e-${Date.now()}`, role: "assistant", text: `Unable to reach AI assistant: ${err.message}` },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function handleFeedback(messageId, score) {
    try {
      await controlPlaneApi.portalFeedback({ messageId, score });
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, feedback: score } : m))
      );
    } catch {
      // Non-blocking CSAT feedback
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-3 text-sm font-medium text-white shadow-lg hover:bg-indigo-700"
      >
        <Sparkles className="h-4 w-4" /> Ask EWS AI
      </button>
    );
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 flex h-[500px] w-[360px] flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <Bot className="h-4 w-4 text-indigo-600" />
          <div>
            <div className="text-sm font-semibold text-slate-900">EWS AI Assistant</div>
            <div className="text-[11px] text-slate-500">Hybrid-RAG · Live Catalog Pricing</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4 text-xs">
        {messages.length === 0 && (
          <div className="space-y-2">
            <p className="text-slate-600">
              Ask about EWS plans, multi-region residency, SSO/SCIM, or enterprise onboarding:
            </p>
            {STARTER_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendMessage(chip)}
                className="block w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-slate-700 hover:border-indigo-300 hover:bg-indigo-50"
              >
                <MessageSquare className="mr-1.5 inline h-3 w-3 text-indigo-600" />
                {chip}
              </button>
            ))}
          </div>
        )}
        {messages.map((m) => (
          <div
            key={m.id}
            className={`rounded-xl px-3 py-2.5 whitespace-pre-wrap ${
              m.role === "user"
                ? "ml-8 bg-indigo-600 text-white"
                : "mr-4 border border-slate-200 bg-slate-50 text-slate-800"
            }`}
          >
            <div>{m.text}</div>
            {m.ctaActions?.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {m.ctaActions.map((cta) => (
                  <Link
                    key={cta.href}
                    href={cta.href}
                    className="rounded-md bg-white px-2 py-1 text-[11px] font-medium text-indigo-700 border border-indigo-200 hover:bg-indigo-50"
                  >
                    {cta.label}
                  </Link>
                ))}
              </div>
            )}
            {m.role === "assistant" && !String(m.id).startsWith("e-") && (
              <div className="mt-2 flex items-center gap-2 text-slate-400">
                <button
                  type="button"
                  onClick={() => handleFeedback(m.id, 1)}
                  className={m.feedback === 1 ? "text-emerald-600" : "hover:text-slate-700"}
                >
                  <ThumbsUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleFeedback(m.id, -1)}
                  className={m.feedback === -1 ? "text-rose-600" : "hover:text-slate-700"}
                >
                  <ThumbsDown className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex items-center gap-2 border-t border-slate-200 p-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about plans, SSO, residency..."
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-indigo-600 p-2 text-white hover:bg-indigo-700 disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
