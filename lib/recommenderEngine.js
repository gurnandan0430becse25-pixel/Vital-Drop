/**
 * Recommendation engine for Indian Insurance & Mutual Funds.
 * Scores plans and funds deterministically based on user age, income,
 * dependents, risk appetite, goal, horizon, and existing coverage.
 */

export const RISK_PROFILES = [
  { id: 'conservative', label: 'Conservative', desc: 'Capital preservation & steady returns' },
  { id: 'moderate', label: 'Moderate', desc: 'Balanced growth with controlled volatility' },
  { id: 'aggressive', label: 'Aggressive', desc: 'High long-term growth, higher volatility' },
];

export const FINANCIAL_GOALS = [
  { id: 'wealth', label: 'Wealth Creation' },
  { id: 'tax', label: 'Tax Saving (80C/80D)' },
  { id: 'retirement', label: 'Retirement Corpus' },
  { id: 'protection', label: 'Family Protection' },
  { id: 'education', label: 'Child Education' },
];

const MUTUAL_FUNDS_CATALOG = [
  {
    id: 'nifty50-index',
    name: 'UTI / HDFC Nifty 50 Index Fund',
    category: 'Equity',
    subCategory: 'Large Cap Index',
    risk: 'Moderate',
    cagr3Y: 14.2,
    cagr5Y: 15.6,
    expenseRatio: 0.18,
    minSip: 500,
    lockIn: 'None',
    taxBenefit: false,
    suitedRisks: ['moderate', 'aggressive'],
    suitedGoals: ['wealth', 'retirement', 'education'],
    minHorizon: 5,
    highlights: ['Ultra-low expense ratio', 'Tracks top 50 NSE companies', 'Core portfolio anchor'],
  },
  {
    id: 'flexi-cap',
    name: 'Parag Parikh Flexi Cap Fund',
    category: 'Equity',
    subCategory: 'Flexi Cap',
    risk: 'Moderate-High',
    cagr3Y: 18.4,
    cagr5Y: 21.2,
    expenseRatio: 0.62,
    minSip: 1000,
    lockIn: 'None',
    taxBenefit: false,
    suitedRisks: ['moderate', 'aggressive'],
    suitedGoals: ['wealth', 'retirement', 'education'],
    minHorizon: 5,
    highlights: ['Dynamic Large/Mid/Small allocation', 'Global tech diversification', 'Strong downside protection'],
  },
  {
    id: 'elss-tax-saver',
    name: 'Mirae Asset / Quant ELSS Tax Saver',
    category: 'ELSS',
    subCategory: 'Tax Saving Equity',
    risk: 'High',
    cagr3Y: 17.1,
    cagr5Y: 19.8,
    expenseRatio: 0.58,
    minSip: 500,
    lockIn: '3 Years',
    taxBenefit: true,
    suitedRisks: ['moderate', 'aggressive'],
    suitedGoals: ['tax', 'wealth'],
    minHorizon: 3,
    highlights: ['Section 80C deduction up to ₹1.5L', 'Shortest 3-yr lock-in among 80C', 'Equity-linked compounding'],
  },
  {
    id: 'midcap-growth',
    name: 'HDFC / Kotak Midcap Opportunities',
    category: 'Equity',
    subCategory: 'Mid Cap',
    risk: 'High',
    cagr3Y: 22.6,
    cagr5Y: 24.1,
    expenseRatio: 0.74,
    minSip: 500,
    lockIn: 'None',
    taxBenefit: false,
    suitedRisks: ['aggressive'],
    suitedGoals: ['wealth', 'retirement'],
    minHorizon: 7,
    highlights: ['High alpha potential', 'Focus on emerging sector leaders', 'Best for 7+ year horizons'],
  },
  {
    id: 'balanced-advantage',
    name: 'ICICI Prudential Balanced Advantage',
    category: 'Hybrid',
    subCategory: 'Dynamic Asset Allocation',
    risk: 'Moderate',
    cagr3Y: 12.8,
    cagr5Y: 13.5,
    expenseRatio: 0.85,
    minSip: 1000,
    lockIn: 'None',
    taxBenefit: false,
    suitedRisks: ['conservative', 'moderate'],
    suitedGoals: ['wealth', 'retirement', 'protection', 'education'],
    minHorizon: 3,
    highlights: ['Auto-rebalances equity & debt', 'Lower drawdown in market corrections', 'Ideal for first-time investors'],
  },
  {
    id: 'conservative-hybrid',
    name: 'SBI / HDFC Conservative Hybrid Fund',
    category: 'Hybrid',
    subCategory: 'Debt-Oriented Hybrid',
    risk: 'Low-Moderate',
    cagr3Y: 9.4,
    cagr5Y: 9.9,
    expenseRatio: 0.65,
    minSip: 500,
    lockIn: 'None',
    taxBenefit: false,
    suitedRisks: ['conservative'],
    suitedGoals: ['protection', 'retirement', 'education'],
    minHorizon: 2,
    highlights: ['75-80% high-grade debt stability', '20-25% equity kicker', 'Beats traditional FD returns'],
  },
  {
    id: 'liquid-emergency',
    name: 'Nippon India / HDFC Liquid Fund',
    category: 'Debt',
    subCategory: 'Liquid & Emergency',
    risk: 'Low',
    cagr3Y: 6.8,
    cagr5Y: 6.4,
    expenseRatio: 0.21,
    minSip: 500,
    lockIn: 'None',
    taxBenefit: false,
    suitedRisks: ['conservative', 'moderate', 'aggressive'],
    suitedGoals: ['protection'],
    minHorizon: 1,
    highlights: ['Instant redemption up to ₹50k/day', 'Virtually zero interest-rate risk', 'Ideal for 6-month emergency fund'],
  },
];

export function formatINR(value) {
  if (!Number.isFinite(value)) return '₹0';
  if (value >= 10_000_000) return `₹${(value / 10_000_000).toFixed(2)} Cr`;
  if (value >= 100_000) return `₹${(value / 100_000).toFixed(2)} L`;
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}

export function calculateSipFutureValue(monthlySip, years, annualReturnPct) {
  const r = annualReturnPct / 12 / 100;
  const n = Math.max(1, years) * 12;
  if (r === 0) return Math.round(monthlySip * n);
  return Math.round(monthlySip * (((Math.pow(1 + r, n) - 1) / r) * (1 + r)));
}

export function generateRecommendations(profile) {
  const {
    age,
    monthlyIncome,
    monthlyBudget,
    dependents,
    riskAppetite,
    goal,
    horizon,
    hasTermLife,
    hasHealthCover,
  } = profile;

  const annualIncome = monthlyIncome * 12;

  // 1. Protection Gap Calculations
  const incomeMultiplier = age < 35 ? 15 : age < 45 ? 12 : 10;
  const recommendedTermCover =
    dependents > 0 || goal === 'protection'
      ? Math.max(5_000_000, Math.round((annualIncome * incomeMultiplier) / 500_000) * 500_000)
      : Math.max(2_500_000, Math.round((annualIncome * 8) / 500_000) * 500_000);

  const recommendedHealthCover =
    dependents >= 2
      ? 1_500_000
      : dependents === 1
      ? 1_000_000
      : age >= 40
      ? 1_000_000
      : 500_000;

  // Estimate monthly insurance premiums (realistic Indian market approximations)
  const termRatePerCrore = age < 30 ? 750 : age < 40 ? 1150 : age < 50 ? 2100 : 3800;
  const estTermMonthly = Math.round((recommendedTermCover / 10_000_000) * termRatePerCrore);
  const estHealthMonthly = Math.round(
    (recommendedHealthCover / 500_000) * (dependents > 0 ? 750 : 480) * (age >= 40 ? 1.35 : 1)
  );
  const estCriticalMonthly = age >= 35 ? 550 : 350;

  // 2. Insurance Plan Recommendations
  const insurancePlans = [
    {
      id: 'term-life',
      type: 'Term Life Insurance',
      providerExamples: 'HDFC Life Click 2 Protect / ICICI Pru iProtect Smart',
      recommendedCover: recommendedTermCover,
      estimatedMonthlyPremium: estTermMonthly,
      priority: !hasTermLife && (dependents > 0 || goal === 'protection') ? 'Essential' : hasTermLife ? 'Covered (Review)' : 'Recommended',
      matchScore: !hasTermLife ? (dependents > 0 ? 98 : 85) : 65,
      taxSection: 'Section 80C & 10(10D)',
      reason: hasTermLife
        ? `Verify your existing cover is at least ${formatINR(recommendedTermCover)} (${incomeMultiplier}x annual income).`
        : dependents > 0
        ? `With ${dependents} dependent${dependents > 1 ? 's' : ''}, a pure term plan secures ${formatINR(recommendedTermCover)} for your family at ~${formatINR(estTermMonthly)}/mo.`
        : `Lock in a low-cost ${formatINR(recommendedTermCover)} cover early at age ${age} before premiums rise.`,
      features: ['Pure risk protection (no lock-in ULIP fees)', 'Optional accidental death & waiver of premium', '100% tax-free payout under Sec 10(10D)'],
    },
    {
      id: 'health-floater',
      type: dependents > 0 ? 'Family Floater Health Insurance' : 'Individual Health Shield',
      providerExamples: 'HDFC ERGO Optima Secure / Niva Bupa ReAssure 2.0',
      recommendedCover: recommendedHealthCover,
      estimatedMonthlyPremium: estHealthMonthly,
      priority: !hasHealthCover ? 'Essential' : 'Covered (Top-Up)',
      matchScore: !hasHealthCover ? 97 : 72,
      taxSection: 'Section 80D (up to ₹25k–₹50k)',
      reason: hasHealthCover
        ? `Ensure your base policy + super top-up totals ${formatINR(recommendedHealthCover)} to beat medical inflation.`
        : `Protects your investments from medical emergencies with ${formatINR(recommendedHealthCover)} cashless cover.`,
      features: ['Zero room-rent capping & no-claim bonus', 'Cashless hospitalization across 10,000+ hospitals', 'Annual preventive health check-ups'],
    },
    {
      id: 'critical-illness',
      type: 'Critical Illness & Super Top-Up',
      providerExamples: 'Tata AIG MediCare Plus / Care Advantage',
      recommendedCover: 1_500_000,
      estimatedMonthlyPremium: estCriticalMonthly,
      priority: age >= 35 || goal === 'protection' ? 'High Priority' : 'Optional Add-on',
      matchScore: age >= 35 ? 88 : 74,
      taxSection: 'Section 80D',
      reason: `Lump-sum payout on major diagnoses or high-deductible top-up to shield your ${horizon}-year investment corpus.`,
      features: ['Covers 30+ critical illnesses with lump-sum payout', 'Bridges high medical bills beyond base cover', 'Very low premium when paired with base policy'],
    },
  ];

  // 3. Budget Allocation (Protection vs. SIPs)
  const neededInsuranceBudget =
    (!hasTermLife ? estTermMonthly : 0) + (!hasHealthCover ? estHealthMonthly : 0);
  const cappedInsuranceBudget = Math.min(Math.round(monthlyBudget * 0.3), neededInsuranceBudget);
  const investableSipBudget = Math.max(1000, monthlyBudget - cappedInsuranceBudget);

  // 4. Score & Rank Mutual Funds
  const scoredFunds = MUTUAL_FUNDS_CATALOG.map((fund) => {
    let score = 55;
    const reasons = [];

    if (fund.suitedRisks.includes(riskAppetite)) {
      score += 22;
      reasons.push(`Matches your ${riskAppetite} risk profile`);
    } else if (riskAppetite === 'moderate' && fund.risk === 'Low') {
      score += 8;
    }

    if (fund.suitedGoals.includes(goal)) {
      score += 15;
      reasons.push(`Aligned with ${FINANCIAL_GOALS.find((g) => g.id === goal)?.label || goal}`);
    }

    if (horizon >= fund.minHorizon) {
      score += 8;
    } else {
      score -= 18;
      reasons.push(`Better suited for ${fund.minHorizon}+ yr horizon`);
    }

    if (goal === 'tax' && fund.taxBenefit) {
      score += 12;
      reasons.push('Eligible for Section 80C tax deduction');
    }

    if (fund.minSip <= investableSipBudget) {
      score += 3;
    }

    const clampedScore = Math.max(40, Math.min(99, score));
    return {
      ...fund,
      matchScore: clampedScore,
      reason: reasons[0] || `Strong ${fund.subCategory.toLowerCase()} option with ${fund.cagr5Y}% 5Y CAGR.`,
    };
  }).sort((a, b) => b.matchScore - a.matchScore);

  // 5. Assign suggested SIP allocation weights to top 3 funds
  const top3 = scoredFunds.slice(0, 3);
  const weights = riskAppetite === 'aggressive' ? [0.45, 0.35, 0.2] : riskAppetite === 'moderate' ? [0.4, 0.35, 0.25] : [0.45, 0.3, 0.25];

  const allocatedTopFunds = top3.map((f, idx) => {
    const rawSip = investableSipBudget * weights[idx];
    const suggestedSip = Math.max(f.minSip, Math.round(rawSip / 500) * 500);
    return {
      ...f,
      suggestedSip,
      projectedCorpus: calculateSipFutureValue(suggestedSip, horizon, f.cagr5Y),
    };
  });

  const totalProjectedCorpus = allocatedTopFunds.reduce((sum, f) => sum + f.projectedCorpus, 0);
  const totalMonthlySip = allocatedTopFunds.reduce((sum, f) => sum + f.suggestedSip, 0);

  return {
    summary: {
      recommendedTermCover,
      recommendedHealthCover,
      neededInsuranceBudget,
      cappedInsuranceBudget,
      investableSipBudget,
      totalMonthlySip,
      totalProjectedCorpus,
      totalInvested: totalMonthlySip * horizon * 12,
    },
    insurancePlans,
    recommendedFunds: scoredFunds,
    allocatedPortfolio: allocatedTopFunds,
  };
}
