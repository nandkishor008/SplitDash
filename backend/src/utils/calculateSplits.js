export const calculateSplits = ({
  splitType,
  totalAmount,
  participantIds,
  exactAmounts,
  percentages
}) => {
  if (!Array.isArray(participantIds)) {
    throw new Error("At least one participant is required");
  }
  const n = participantIds.length;
  const totalCents = Math.round(Number(totalAmount) * 100);
  const result = [];

  if (!Number.isFinite(totalCents) || totalCents <= 0 || n === 0) {
    throw new Error("A positive amount and at least one participant are required");
  }

  const toAmount = (cents) => Number((cents / 100).toFixed(2));
  if (splitType === "EQUAL") {
    const share = Math.floor(totalCents / n);
    const remainder = totalCents % n;
    for (let i = 0; i < n; i++) {
      result.push({ user: participantIds[i], amount: toAmount(share + (i < remainder ? 1 : 0)) });
    }
  } else if (splitType === "EXACT") {
    if (!Array.isArray(exactAmounts) || exactAmounts.length !== n ||
        exactAmounts.some((amount) => !Number.isFinite(Number(amount)) || Number(amount) < 0)) {
      throw new Error("Enter a valid amount for each participant");
    }
    const amounts = exactAmounts.map((amount) => Math.round(Number(amount) * 100));
    const total = amounts.reduce((sum, amount) => sum + amount, 0);
    if (total !== totalCents) {
      throw new Error("Exact amounts must sum to total amount");
    }
    for (let i = 0; i < n; i++) {
      result.push({ user: participantIds[i], amount: toAmount(amounts[i]) });
    }
  } else if (splitType === "PERCENT") {
    if (!Array.isArray(percentages) || percentages.length !== n ||
        percentages.some((percent) => !Number.isFinite(Number(percent)) || Number(percent) < 0)) {
      throw new Error("Enter a valid percentage for each participant");
    }
    const normalizedPercentages = percentages.map(Number);
    const totalPercent = normalizedPercentages.reduce((sum, percent) => sum + percent, 0);
    if (Math.abs(totalPercent - 100) > 0.01) {
      throw new Error("Percentages must sum to 100");
    }
    const shares = normalizedPercentages.map((percent, index) => {
      const exactCents = (percent / totalPercent) * totalCents;
      const cents = Math.floor(exactCents);
      return { index, cents, remainder: exactCents - cents };
    });
    let remainingCents = totalCents - shares.reduce((sum, share) => sum + share.cents, 0);
    const remainderOrder = [...shares].sort((a, b) => b.remainder - a.remainder || a.index - b.index);
    for (let i = 0; i < remainingCents; i++) {
      remainderOrder[i].cents += 1;
    }
    for (const share of shares) {
      result.push({ user: participantIds[share.index], amount: toAmount(share.cents) });
    }
  } else {
    throw new Error("Invalid split type");
  }

  return result;
};
