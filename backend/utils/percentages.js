/**
 * Allocate 1-decimal-place percentages using largest-remainder (Hamilton) rounding
 * so returned percentages always sum to exactly 100.0% when total > 0.
 */
function allocatePercentages(counts) {
  const total = counts.reduce((sum, count) => sum + Number(count || 0), 0);
  if (total <= 0 || counts.length === 0) {
    return counts.map(() => 0);
  }

  const allocations = counts.map((rawCount, idx) => {
    const count = Number(rawCount || 0);
    const exactTenths = (count * 1000) / total;
    const baseTenths = Math.floor(exactTenths);
    return {
      idx,
      count,
      baseTenths,
      remainder: exactTenths - baseTenths,
    };
  });

  const allocatedSum = allocations.reduce((sum, item) => sum + item.baseTenths, 0);
  let remainingTenths = 1000 - allocatedSum;

  const ranked = [...allocations].sort((a, b) => {
    if (Math.abs(b.remainder - a.remainder) > 1e-9) {
      return b.remainder - a.remainder;
    }
    if (b.count !== a.count) {
      return b.count - a.count;
    }
    return a.idx - b.idx;
  });

  for (let i = 0; i < ranked.length && remainingTenths > 0; i += 1) {
    ranked[i].baseTenths += 1;
    remainingTenths -= 1;
  }

  const result = new Array(counts.length).fill(0);
  for (const item of allocations) {
    result[item.idx] = Number((item.baseTenths / 10).toFixed(1));
  }
  return result;
}

module.exports = {
  allocatePercentages,
};
