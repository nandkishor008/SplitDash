
export const simplifyBalances = (balances) => {
  const netCents = {};

  Object.entries(balances).forEach(([pair, amount]) => {
    const [from, to] = pair.split("_");
    if (!netCents[from]) netCents[from] = 0;
    if (!netCents[to]) netCents[to] = 0;
    const cents = Math.round(Number(amount) * 100);
    netCents[from] -= cents;
    netCents[to] += cents;
  });

  const debtors = [];
  const creditors = [];
  Object.entries(netCents).forEach(([userId, cents]) => {
    if (cents < 0) debtors.push({ userId, cents: -cents });
    else if (cents > 0) creditors.push({ userId, cents });
  });

  const settlements = [];
  let i = 0,
    j = 0;
  while (i < debtors.length && j < creditors.length) {
    const d = debtors[i];
    const c = creditors[j];
    const settledCents = Math.min(d.cents, c.cents);

    settlements.push({
      from: d.userId,
      to: c.userId,
      amount: settledCents / 100
    });

    d.cents -= settledCents;
    c.cents -= settledCents;

    if (d.cents === 0) i++;
    if (c.cents === 0) j++;
  }

  return settlements;
};
