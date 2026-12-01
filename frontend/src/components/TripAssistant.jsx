import React, { useEffect, useRef, useState } from "react";
import { ArrowUp, Check, LoaderCircle, Mic, MicOff, RotateCcw, Sparkles, X } from "lucide-react";
import axiosClient from "../api/axiosClient";
import { buildExpenseDraft } from "./TripAssistant.utils";

const categories = [
  { value: "food", label: "Food & drinks" },
  { value: "transport", label: "Transport" },
  { value: "stay", label: "Stay" },
  { value: "shopping", label: "Shopping" },
  { value: "activities", label: "Activities" },
];

const amountLabel = (amount) => `₹${Number(amount).toLocaleString("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})}`;

const TripAssistant = ({ group, users = [], onExpenseAdded, onCreateExpense, disabled = false }) => {
  const [messages, setMessages] = useState([{
    id: 1,
    role: "assistant",
    text: group
      ? `Tell me about a cost for ${group.name}. For example: “Hotel booking ₹12,000, paid by Rahul, split between everyone.” I’ll check the details with you before saving.`
      : "Choose a group first, then tell me about a trip expense. I’ll ask for any details I need before saving it.",
  }]);
  const [input, setInput] = useState("");
  const [draft, setDraft] = useState(null);
  const [question, setQuestion] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState("");
  const [saveError, setSaveError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [recognitionAvailable, setRecognitionAvailable] = useState(false);
  const endRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setRecognitionAvailable(Boolean(SpeechRecognition));
  }, []);

  useEffect(() => {
    setMessages([{
      id: Date.now(),
      role: "assistant",
      text: group
        ? `Tell me about a cost for ${group.name}. For example: “Hotel booking ₹12,000, paid by Rahul, split between everyone.” I’ll check the details with you before saving.`
        : "Choose a group first, then tell me about a trip expense. I’ll ask for any details I need before saving it.",
    }]);
    setDraft(null);
    setQuestion("");
    setSaveError("");
  }, [group?._id, group?.name]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, question, draft]);

  useEffect(() => () => {
    recognitionRef.current?.stop();
  }, []);

  const appendMessage = (role, text) => {
    setMessages((current) => [...current, { id: Date.now() + Math.random(), role, text }]);
  };

  const processMessage = (rawText) => {
    const text = rawText.trim();
    if (!text) return;
    appendMessage("user", text);
    setInput("");
    setSpeechError("");
    setSaveError("");

    if (!group?._id) {
      appendMessage("assistant", "Select or create a group first. Expenses can only be saved to a group.");
      return;
    }

    const normalized = text.toLowerCase();
    if (/^(cancel|never mind|nevermind|start over|reset)$/i.test(normalized)) {
      setDraft(null);
      setQuestion("");
      appendMessage("assistant", "No problem. Tell me about another trip expense whenever you’re ready.");
      return;
    }

    if (draft && !question && /^(yes|save|confirm|add it|add expense)$/i.test(normalized)) {
      saveDraft(draft);
      return;
    }

    const { draft: next, question: nextQuestion } = buildExpenseDraft({
      text,
      draft,
      question,
      users,
    });
    setDraft(next);
    setQuestion(nextQuestion);
    if (nextQuestion) {
      appendMessage("assistant", nextQuestion);
    } else {
      appendMessage("assistant", `I have ${next.description}, ${amountLabel(next.totalAmount)}, paid by ${users.find((member) => member._id === next.paidBy)?.name || "the selected payer"}, split across ${next.participantIds.length === users.length ? "everyone" : next.participantIds.map((id) => users.find((member) => member._id === id)?.name).filter(Boolean).join(", ")}. Review it below and save when you’re ready.`);
    }
  };

  const saveDraft = async (item) => {
    if (isSaving || !group?._id) return;
    setIsSaving(true);
    setSaveError("");
    try {
      const payload = {
        groupId: group._id,
        description: item.description,
        totalAmount: item.totalAmount,
        paidBy: item.paidBy,
        category: item.category,
        splitType: "EQUAL",
        participantIds: item.participantIds,
      };
      const expense = onCreateExpense
        ? await onCreateExpense(payload)
        : (await axiosClient.post("/expenses", payload)).data;
      onExpenseAdded?.(expense);
      appendMessage("assistant", `Added “${item.description}” to ${group.name}. The group balances have been updated.`);
      setDraft(null);
      setQuestion("");
    } catch (error) {
      console.error("Could not save an expense from the trip assistant:", error);
      setSaveError(error.response?.data?.message || "I couldn't save that expense. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    processMessage(input);
  };

  const handleVoice = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechError("Voice input isn’t available in this browser. You can type instead.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onstart = () => {
      setIsListening(true);
      setSpeechError("");
    };
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript) processMessage(transcript);
    };
    recognition.onerror = (event) => {
      setIsListening(false);
      setSpeechError(event.error === "not-allowed"
        ? "Microphone permission was blocked. Allow it in your browser settings, or type instead."
        : "I couldn’t hear that clearly. Try again or type your message.");
    };
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch (error) {
      console.error("Could not start browser speech recognition:", error);
      setIsListening(false);
      setSpeechError("Voice input couldn’t start. Try again or type your message.");
    }
  };

  const choices = question.toLowerCase().includes("who paid")
    ? users.map((member) => ({ label: member.name, value: `${member.name} paid` }))
    : question.toLowerCase().includes("who should share")
      ? [
        { label: "Everyone", value: "Split equally between everyone" },
        ...users.map((member) => ({ label: member.name, value: `Split between ${member.name}` })),
      ]
      : [];

  return (
    <section className="trip-assistant" id="trip-assistant" aria-labelledby="trip-assistant-title">
      <div className="trip-assistant-heading">
        <div className="trip-assistant-title-group">
          <span className="assistant-sparkle"><Sparkles size={17} /></span>
          <div>
            <span className="eyebrow">YOUR TRIP SIDEKICK</span>
            <h2 id="trip-assistant-title">Add an expense by chatting</h2>
            <p>Tell me what happened. I’ll ask for missing details and wait for your confirmation.</p>
          </div>
        </div>
        <span className="assistant-local-badge">Review before save</span>
      </div>

      <div className="assistant-messages" role="log" aria-live="polite" aria-relevant="additions">
        {messages.map((message) => (
          <div className={`assistant-message assistant-message-${message.role}`} key={message.id}>
            {message.role === "assistant" && <span className="assistant-message-mark"><Sparkles size={13} /></span>}
            <p>{message.text}</p>
          </div>
        ))}
        {choices.length > 0 && (
          <div className="assistant-quick-replies" aria-label="Suggested answers">
            {choices.map((choice) => (
              <button type="button" key={choice.value} onClick={() => processMessage(choice.value)}>
                {choice.label}
              </button>
            ))}
          </div>
        )}
        {draft && !question && (
          <div className="assistant-expense-review">
            <div className="assistant-review-icon"><Check size={17} /></div>
            <div className="assistant-review-copy">
              <strong>{draft.description}</strong>
              <span>{categories.find((item) => item.value === draft.category)?.label || "Other"} · paid by {users.find((member) => member._id === draft.paidBy)?.name}</span>
              <small>{draft.participantIds.length === users.length ? "Split equally with everyone" : `Split between ${draft.participantIds.length} people`}</small>
            </div>
            <strong className="assistant-review-amount">{amountLabel(draft.totalAmount)}</strong>
            <button type="button" className="assistant-review-cancel" aria-label="Cancel expense draft" onClick={() => { setDraft(null); setQuestion(""); }}>
              <X size={15} />
            </button>
          </div>
        )}
        {saveError && <p className="assistant-error" role="alert">{saveError}</p>}
        <div ref={endRef} />
      </div>

      {draft && !question && (
        <div className="assistant-confirm-row">
          <span>Nothing is saved until you confirm.</span>
          <button type="button" className="button-primary" disabled={isSaving} onClick={() => saveDraft(draft)}>
            {isSaving ? <><LoaderCircle size={15} className="assistant-spinner" /> Saving…</> : <><Check size={15} /> Add expense</>}
          </button>
        </div>
      )}

      <form className="assistant-composer" onSubmit={handleSubmit}>
        <button
          type="button"
          className={`assistant-mic-button ${isListening ? "is-listening" : ""}`}
          onClick={handleVoice}
          aria-label={isListening ? "Stop voice input" : "Start voice input"}
          title={recognitionAvailable ? "Speak your expense" : "Voice input may not be supported in this browser"}
        >
          {isListening ? <MicOff size={17} /> : <Mic size={17} />}
          {isListening && <span className="assistant-listening-pulse" />}
        </button>
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          disabled={!group || disabled || isSaving}
          placeholder={isListening ? "Listening…" : "Try “Taxi ₹2,400, paid by Rahul”"}
          aria-label="Describe a trip expense"
        />
        {draft && !question && (
          <button type="button" className="assistant-reset-button" onClick={() => { setDraft(null); setQuestion(""); appendMessage("assistant", "Draft cleared. Tell me about another expense."); }} aria-label="Clear draft">
            <RotateCcw size={16} />
          </button>
        )}
        <button type="submit" className="assistant-send-button" disabled={!input.trim() || !group || disabled || isSaving} aria-label="Send message">
          <ArrowUp size={17} />
        </button>
      </form>
      {speechError && <p className="assistant-speech-error" role="status">{speechError}</p>}
      <p className="assistant-disclaimer">Voice transcription uses your browser’s speech service. Review every detail before adding it.</p>
    </section>
  );
};

export default TripAssistant;
