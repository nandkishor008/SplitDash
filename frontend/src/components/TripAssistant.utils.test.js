import { buildExpenseDraft } from "./TripAssistant.utils";

const members = [
  { _id: "rahul-id", name: "Rahul" },
  { _id: "aisha-id", name: "Aisha" },
  { _id: "neha-id", name: "Neha" },
];

test("turns a complete trip expense message into a reviewable equal-split draft", () => {
  const result = buildExpenseDraft({
    text: "Hotel booking ₹12,000, paid by Rahul, split equally between everyone",
    users: members,
  });

  expect(result.question).toBe("");
  expect(result.draft).toEqual({
    description: "Hotel booking",
    totalAmount: 12000,
    category: "stay",
    paidBy: "rahul-id",
    participantIds: ["rahul-id", "aisha-id", "neha-id"],
  });
});

test("asks for the payer when the message omits them and accepts a name as the follow-up", () => {
  const firstTurn = buildExpenseDraft({
    text: "Taxi fare ₹2,400",
    users: members,
  });

  expect(firstTurn.question).toBe("Who paid for it?");

  const secondTurn = buildExpenseDraft({
    text: "Rahul",
    draft: firstTurn.draft,
    question: firstTurn.question,
    users: members,
  });

  expect(secondTurn.draft.paidBy).toBe("rahul-id");
  expect(secondTurn.question).toMatch(/Who should share this cost/);
});

test("asks for an amount and accepts a bare number as the answer", () => {
  const firstTurn = buildExpenseDraft({
    text: "Dinner",
    users: members,
  });
  expect(firstTurn.question).toMatch(/How much was Dinner/);

  const secondTurn = buildExpenseDraft({
    text: "3200",
    draft: firstTurn.draft,
    question: firstTurn.question,
    users: members,
  });
  expect(secondTurn.draft.totalAmount).toBe(3200);
  expect(secondTurn.draft.description).toBe("Dinner");
});
