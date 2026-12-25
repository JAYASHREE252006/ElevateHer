import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { COACH_MODES, startCoachChat } from "../../ai/features";
import { friendlyAIError } from "../../ai/utils";

export default function CoachChat() {
  const { profile } = useAuth();
  const [modeKey, setModeKey] = useState("career");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const chatRef = useRef(null); // holds the live chat session (it remembers earlier turns)
  const endRef = useRef(null);
  const mode = COACH_MODES[modeKey];

  // Start a fresh chat session whenever the mode changes.
  useEffect(() => {
    try {
      chatRef.current = startCoachChat(modeKey, profile);
      setError("");
    } catch (err) {
      console.error(err);
      chatRef.current = null;
      setError(friendlyAIError(err));
    }
    setMessages([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modeKey]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages]);

  async function send(text) {
    const msg = text.trim();
    if (!msg || sending || !chatRef.current) return;
    setError("");
    setSending(true);
    setInput("");
    setMessages((m) => [...m, { role: "user", text: msg }, { role: "model", text: "" }]);
    let received = "";
    try {
      // Streaming: the reply appears word by word instead of all at once.
      const result = await chatRef.current.sendMessageStream(msg);
      for await (const chunk of result.stream) {
        received += chunk.text();
        const snapshot = received;
        setMessages((m) => {
          const copy = m.slice();
          copy[copy.length - 1] = { role: "model", text: snapshot };
          return copy;
        });
      }
    } catch (err) {
      console.error(err);
      setError(friendlyAIError(err));
      if (!received) setMessages((m) => m.slice(0, -1)); // remove the empty bubble
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-3">
        {Object.entries(COACH_MODES).map(([key, m]) => (
          <button
            key={key}
            onClick={() => !sending && setModeKey(key)}
            aria-pressed={modeKey === key}
            className={`px-4 py-1.5 rounded-full text-sm border transition-colors ${
              modeKey === key
                ? "bg-teal text-white border-teal"
                : "border-ink/15 text-ink/60 hover:border-ink/40"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>
      <p className="text-sm text-ink/60 mb-4">{mode.blurb}</p>

      <div className="rounded-2xl border border-ink/10 bg-white">
        <div className="h-[420px] overflow-y-auto p-5 space-y-4" aria-live="polite">
          {messages.length === 0 && (
            <div>
              <p className="text-sm text-ink/50 mb-3">Try one of these to get started:</p>
              <div className="flex flex-wrap gap-2">
                {mode.starters.map((s) => (
                  <button
                    key={s}
                    onClick={() => send(s)}
                    className="text-left text-sm rounded-full border border-ink/15 px-4 py-2 hover:border-teal hover:text-teal transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap ${
                  m.role === "user" ? "bg-ink text-paper" : "bg-paper-dim text-ink"
                }`}
              >
                {m.text || <span className="text-ink/40">Thinking...</span>}
              </div>
            </div>
          ))}
          <div ref={endRef} />
        </div>

        {error && <p className="px-5 pb-3 text-sm text-red-600">{error}</p>}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex gap-3 border-t border-ink/10 p-4"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={500}
            placeholder="Ask anything..."
            aria-label="Message to the AI coach"
            className="flex-1 rounded-lg border border-ink/15 px-4 py-2.5 text-sm outline-none focus:border-teal"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="rounded-full bg-ink text-paper text-sm font-semibold px-5 hover:bg-teal transition-colors disabled:opacity-50"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
