const categories = [
  { value: "food", label: "Food & drinks", words: ["food", "dinner", "lunch", "breakfast", "restaurant", "cafe", "coffee", "meal", "drinks"] },
  { value: "transport", label: "Transport", words: ["taxi", "cab", "uber", "fuel", "petrol", "bus", "train", "flight", "transport", "travel"] },
  { value: "stay", label: "Stay", words: ["hotel", "stay", "room", "booking", "accommodation", "resort", "airbnb"] },
  { value: "shopping", label: "Shopping", words: ["shopping", "souvenir", "souvenirs", "market"] },
  { value: "activities", label: "Activities", words: ["activity", "activities", "tickets", "ticket", "sports", "tour", "museum", "water sports", "adventure"] },
];

const getAmount = (text, allowPlainNumber = false) => {
  const match = text.match(/(?:₹|rs\.?|inr)\s*([\d,]+(?:\.\d{1,2})?)|([\d,]+(?:\.\d{1,2})?)\s*(?:₹|rs\.?|rupees?|inr)/i)
    || text.match(/(?:amount|cost|total)\s*(?:is|of|:)?\s*₹?\s*([\d,]+(?:\.\d{1,2})?)/i)
    || (allowPlainNumber ? text.match(/^\s*([\d,]+(?:\.\d{1,2})?)\s*$/) : null);
  const value = match && Number((match[1] || match[2]).replace(/,/g, ""));
  return Number.isFinite(value) && value > 0 ? value : null;
};

const getCategory = (text) => {
  const normalized = text.toLowerCase();
  return categories.find(({ words }) => words.some((word) => normalized.includes(word)))?.value || "other";
};

const getDescription = (text, category, users) => {
  const withoutNames = users.reduce((value, member) => member.name
    ? value.replace(new RegExp(`\\b${member.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "ig"), " ")
    : value, text);
  const cleaned = withoutNames
    .replace(/(?:₹|rs\.?|inr)\s*[\d,]+(?:\.\d{1,2})?|[\d,]+(?:\.\d{1,2})?\s*(?:₹|rs\.?|rupees?|inr)/ig, " ")
    .replace(/\b(?:amount|cost|total)\s*(?:is|of|:)?\s*[\d,]+(?:\.\d{1,2})?/ig, " ")
    .replace(/\b(?:paid\s+by|pay(?:ment)?\s+by|i\s+paid|we\s+paid|paid)\b/ig, " ")
    .replace(/\b(?:split|shared|share)\s+(?:equally\s+)?(?:among|between|with|for)?\b/ig, " ")
    .replace(/\b(?:everyone|everybody|all|group|people|members|please|add|log|record|expense|for|the)\b/ig, " ")
    .replace(/\s+/g, " ")
    .replace(/^[\s,.:;-]+|[\s,.:;-]+$/g, "")
    .trim();
  if (cleaned.length >= 2 && cleaned.length <= 120) {
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }
  const categoryLabel = categories.find((item) => item.value === category)?.label || "Group expense";
  return category === "other" ? "Trip expense" : categoryLabel;
};

const getNextQuestion = (draft) => {
  if (!draft.description) return "What was the expense for?";
  if (!draft.totalAmount) return `How much was ${draft.description}? You can reply with an amount such as ₹2,400.`;
  if (!draft.paidBy) return "Who paid for it?";
  if (!draft.participantIds?.length) return "Who should share this cost? Say “everyone” or name the people.";
  return "";
};

export const buildExpenseDraft = ({ text, draft, question = "", users = [] }) => {
  const normalized = text.toLowerCase();
  const base = draft || {
    description: "",
    totalAmount: null,
    category: getCategory(text),
    paidBy: "",
    participantIds: [],
  };
  const next = { ...base };
  const amount = getAmount(text, question.toLowerCase().includes("how much"));
  if (amount) next.totalAmount = amount;

  const category = getCategory(text);
  if (category !== "other" || !draft) next.category = category;

  const memberMatch = users.find((member) => normalized.includes(member.name?.toLowerCase()));
  if (question.toLowerCase().includes("who paid") && memberMatch) {
    next.paidBy = memberMatch._id;
  } else if (/\b(paid by|pay(?:ment)? by|who paid)\b/.test(normalized) && memberMatch) {
    next.paidBy = memberMatch._id;
  }

  if (question.toLowerCase().includes("who should share") ||
      /\b(split|shared|share)\b/.test(normalized)) {
    if (/\b(everyone|everybody|all|whole group|group)\b/.test(normalized)) {
      next.participantIds = users.map((member) => member._id);
    } else {
      const mentioned = users.filter((member) => normalized.includes(member.name?.toLowerCase()));
      if (mentioned.length) next.participantIds = mentioned.map((member) => member._id);
    }
  }

  const descriptionFromMessage = getDescription(text, next.category, users);
  if (!next.description || (draft && !question && descriptionFromMessage.length > 2)) {
    const looksLikeAnswer = question && (
      question.toLowerCase().includes("how much") ||
      question.toLowerCase().includes("who paid") ||
      question.toLowerCase().includes("who should share")
    );
    if (!looksLikeAnswer) next.description = descriptionFromMessage;
  }
  if (question.toLowerCase().includes("what was the expense for")) {
    next.description = descriptionFromMessage;
    next.category = getCategory(text);
  }

  return { draft: next, question: getNextQuestion(next) };
};
