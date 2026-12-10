import { NextResponse } from 'next/server';
import { yahooFinance } from '@/lib/apiClients';
import { INDIAN_STOCKS } from '@/lib/indianStocks';

function formatINR(v) {
  if (!Number.isFinite(v)) return '₹0';
  if (v >= 10_000_000) return `₹${(v / 10_000_000).toFixed(2)} Cr`;
  if (v >= 100_000) return `₹${(v / 100_000).toFixed(2)} L`;
  return `₹${Math.round(v).toLocaleString('en-IN')}`;
}

function parseFinancialMath(query) {
  const q = query.toLowerCase().replace(/,/g, '');

  // Detect lumpsum vs SIP
  const isLumpsum = /\b(lumpsum|lump\s*sum|one\s*time|once|today)\b/i.test(q) && !/\b(month|monthly|sip|pm|per\s*month)\b/i.test(q);

  let amount = 0;
  const croreMatch = q.match(/(?:₹|rs\.?\s*)?(\d+(?:\.\d+)?)\s*(?:cr|crore|crores)/i);
  const lakhMatch = q.match(/(?:₹|rs\.?\s*)?(\d+(?:\.\d+)?)\s*(?:lakh|lakhs|lac|lacs)/i);
  const kMatch = q.match(/(?:₹|rs\.?\s*)?(\d+(?:\.\d+)?)k\b/i);
  const plainMatch = q.match(/(?:₹|rs\.?\s*|rupees?\s*)(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*(?:\/|-)?(?:month|monthly|mo\b|pm\b|per\s*month)/i);

  if (croreMatch) amount = parseFloat(croreMatch[1]) * 10_000_000;
  else if (lakhMatch) amount = parseFloat(lakhMatch[1]) * 100_000;
  else if (kMatch) amount = parseFloat(kMatch[1]) * 1_000;
  else if (plainMatch) amount = parseFloat(plainMatch[1] ?? plainMatch[2]);

  let years = 0;
  const yearsMatch = q.match(/(\d+(?:\.\d+)?)\s*(?:years?|yrs?)/i);
  const monthsMatch = q.match(/(\d+)\s*months?/i);
  if (yearsMatch) years = parseFloat(yearsMatch[1]);
  else if (monthsMatch) years = parseFloat(monthsMatch[1]) / 12;

  let returnRate = 12;
  const rateMatch = q.match(/(?:at|@)\s*(\d+(?:\.\d+)?)\s*%|(\d+(?:\.\d+)?)\s*(?:percent|%)/i);
  if (rateMatch) returnRate = parseFloat(rateMatch[1] ?? rateMatch[2]);

  if (amount > 0 && years > 0) {
    if (isLumpsum) {
      const finalValue = Math.round(amount * Math.pow(1 + returnRate / 100, years));
      const profit = finalValue - Math.round(amount);
      return {
        type: 'lumpsum',
        amount: Math.round(amount),
        years,
        returnRate,
        totalInvested: Math.round(amount),
        finalValue,
        profit,
      };
    } else {
      const r = returnRate / 12 / 100;
      const n = Math.max(1, Math.round(years * 12));
      const fv = r === 0 ? amount * n : amount * (((Math.pow(1 + r, n) - 1) / r) * (1 + r));
      const totalInvested = Math.round(amount * n);
      const finalValue = Math.round(fv);
      return {
        type: 'sip',
        monthly: Math.round(amount),
        years,
        returnRate,
        totalInvested,
        finalValue,
        profit: finalValue - totalInvested,
      };
    }
  }

  return null;
}

function detectStockSymbol(query) {
  const upper = query.toUpperCase();
  const explicit = upper.match(/\b([A-Z0-9&_-]+\.(?:NS|BO))\b/);
  if (explicit) return explicit[1];
  if (/\bNIFTY\b/i.test(query)) return '^NSEI';
  if (/\bSENSEX\b/i.test(query)) return '^BSESN';

  const qLower = query.toLowerCase();
  for (const s of INDIAN_STOCKS) {
    const base = s.symbol.replace(/\.(NS|BO)$/i, '').toLowerCase();
    const shortName = s.name.toLowerCase().split(' ')[0];
    if (
      new RegExp(`\\b${base}\\b`, 'i').test(qLower) ||
      (shortName.length >= 4 && new RegExp(`\\b${shortName}\\b`, 'i').test(qLower))
    ) {
      return s.symbol;
    }
  }
  return null;
}

function buildDeterministicAnswer(question, mathResult, liveQuote, context) {
  const q = question.toLowerCase();

  if (/^(hi|hello|hey|namaste|hii+|good\s*(morning|afternoon|evening))[\s!.,?]*$/i.test(q.trim())) {
    return `Hi! I'm the **Vital Drop What-If AI Bot**. Ask me any stock price (e.g. *"What is RELIANCE.NS trading at?"*), an investment projection (*"What if I invest ₹10,000/month for 10 years?"*), or any question about insurance, taxes, or your portfolio!`;
  }

  // 1. Live Stock Quote / Crash on a Stock
  if (liveQuote) {
    const price = liveQuote.regularMarketPrice ?? liveQuote.postMarketPrice ?? 0;
    const prev = liveQuote.regularMarketPreviousClose ?? price;
    const pct = prev ? (((price - prev) / prev) * 100).toFixed(2) : '0.00';
    const dropMatch = q.match(/(\d+(?:\.\d+)?)\s*%\s*(?:drop|crash|fall|down|dip)/i) || q.match(/(?:drop|crash|fall)\s*(?:by\s*)?(\d+(?:\.\d+)?)\s*%/i);
    const riseMatch = q.match(/(\d+(?:\.\d+)?)\s*%\s*(?:rise|gain|up|rally)/i) || q.match(/(?:rise|gain|grow)\s*(?:by\s*)?(\d+(?:\.\d+)?)\s*%/i);

    let scenarioNote = '';
    if (dropMatch && price > 0) {
      const d = parseFloat(dropMatch[1]);
      const stressed = price * (1 - d / 100);
      const neededRecovery = ((1 / (1 - d / 100) - 1) * 100).toFixed(1);
      scenarioNote = `\n\n**What-If -${d}% Drop Scenario:**\n- Simulated price: **${formatINR(stressed)}** (down from ${formatINR(price)})\n- Gain needed to recover back to breakeven: **+${neededRecovery}%**`;
    } else if (riseMatch && price > 0) {
      const g = parseFloat(riseMatch[1]);
      const target = price * (1 + g / 100);
      scenarioNote = `\n\n**What-If +${g}% Rally Scenario:**\n- Simulated target price: **${formatINR(target)}**`;
    }

    return `**${liveQuote.shortName || liveQuote.symbol} (${liveQuote.symbol}) — Live Market Snapshot**\n- Current Price: **${formatINR(price)}** (${Number(pct) >= 0 ? '+' : ''}${pct}% today)\n- Day Range: ${formatINR(liveQuote.regularMarketDayLow || price)} – ${formatINR(liveQuote.regularMarketDayHigh || price)}\n- 52-Week Range: ${formatINR(liveQuote.fiftyTwoWeekLow || price)} – ${formatINR(liveQuote.fiftyTwoWeekHigh || price)}${scenarioNote}`;
  }

  // 2. SIP / Lumpsum Math
  if (mathResult) {
    const mult = (mathResult.finalValue / Math.max(1, mathResult.totalInvested)).toFixed(2);
    if (mathResult.type === 'sip') {
      return `Investing **${formatINR(mathResult.monthly)}/month** for **${mathResult.years} years** at **${mathResult.returnRate}% p.a.** compounds your total investment of **${formatINR(mathResult.totalInvested)}** into **${formatINR(mathResult.finalValue)}** (${mult}×).\n\n- **Estimated Wealth Gain:** ${formatINR(mathResult.profit)}\n- **Tip:** Even a 10% annual step-up in your monthly SIP can significantly boost this final corpus.`;
    }
    return `A one-time lumpsum of **${formatINR(mathResult.amount)}** invested for **${mathResult.years} years** at **${mathResult.returnRate}% p.a.** grows to **${formatINR(mathResult.finalValue)}** (${mult}×), generating **${formatINR(mathResult.profit)}** in compounding gains.`;
  }

  // 3. Market Crash / Drawdown Recovery
  const crashMatch = q.match(/(\d+(?:\.\d+)?)\s*%/) && /\b(crash|drop|fall|correction|bear|drawdown|recover)\b/i.test(q);
  if (crashMatch) {
    const dropPct = Math.min(90, Math.max(5, parseFloat(q.match(/(\d+(?:\.\d+)?)\s*%/)[1])));
    const recoveryPct = ((1 / (1 - dropPct / 100) - 1) * 100).toFixed(1);
    const yearsAt12 = (Math.log(1 / (1 - dropPct / 100)) / Math.log(1.12)).toFixed(1);
    return `**Market Crash Simulation (-${dropPct}% Drawdown)**\n- If a ₹10,00,000 portfolio drops **${dropPct}%**, it falls to **${formatINR(1000000 * (1 - dropPct / 100))}**.\n- **Recovery Math:** It requires a **+${recoveryPct}%** gain just to break even.\n- **Estimated Recovery Time:** At 12% annualized growth, recovery takes ~**${yearsAt12} years** without fresh SIPs (and significantly faster if you keep your SIPs running during the dip!).`;
  }

  // 4. Portfolio context question
  if (/\b(my portfolio|holdings|balance|cash|pnl|profit)\b/i.test(q) && context?.portfolio) {
    const p = context.portfolio;
    return `**Your Virtual Portfolio Summary**\n- Available Cash Balance: **${formatINR(p.balance ?? 0)}**\n- Total Invested: **${formatINR(p.totalInvested ?? 0)}**\n- Active Holdings: **${p.holdingsCount ?? 0}** stocks\n\nYou can ask me about any specific holding (e.g. *"What if RELIANCE.NS drops 15%?"*) or visit the **Portfolio** page for live P&L.`;
  }

  // 5. Insurance / Mutual Funds / Tax / Retirement / General Finance
  if (/\b(term|life insurance|health insurance|ulip|insurance|80d)\b/i.test(q)) {
    return `**Insurance Planning Rule of Thumb (India)**\n- **Term Life Cover:** Aim for **12–15× your annual income** if you have dependents. Pure term plans are far more cost-effective than ULIPs or endowment policies.\n- **Health Insurance:** Maintain at least **₹10L–₹15L** family floater cover (eligible for **Section 80D** deductions) before locking money into long-term equity.\n\nTry the **Recommender** tab for an exact cover and premium estimate tailored to your age and income.`;
  }

  if (/\b(tax|80c|elss|ltcg|stcg)\b/i.test(q)) {
    return `**Indian Investment Tax Quick Guide**\n- **Section 80C (Old Regime):** Up to **₹1.5 Lakh/year** via ELSS Mutual Funds (shortest 3-year lock-in), PPF, or Term Life premiums.\n- **Equity LTCG (>1 year):** Gains above **₹1.25 Lakh/year** are taxed at **12.5%**.\n- **Equity STCG (<1 year):** Taxed at **20%**.\n- **Section 80D:** Health insurance premiums up to ₹25,000 (₹50,000 for senior citizens).`;
  }

  if (/\b(inflation|purchasing power|real return)\b/i.test(q)) {
    return `**How Inflation Affects Your Returns**\nIf your portfolio earns **12% p.a.** and Indian CPI inflation is **6% p.a.**, your **real inflation-adjusted return** is approximately **5.66% p.a.** (` + '`(1.12 / 1.06) - 1`' + `).\n\nOver 15 years, ₹1 Crore in nominal terms has the purchasing power of ~**₹41.7 Lakh** in today's money — which is why beating inflation with equity/hybrid SIPs is critical for long-term goals.`;
  }

  if (/\b(sip|lumpsum|mutual fund|nifty|index|midcap|flexi)\b/i.test(q)) {
    return `**Mutual Fund & SIP Strategy**\n- **SIPs** automate rupee-cost averaging, buying more units when markets dip and fewer when markets peak.\n- **Core + Satellite:** Anchor 50–60% in a low-cost **Nifty 50 Index / Flexi Cap** fund, and allocate 20–30% to **Mid Cap** only if your horizon is **7+ years**.\n\nAsk me a specific scenario like *"What if I invest ₹15,000/month for 12 years at 13%?"* for exact numbers!`;
  }

  if (/\b(emergency|liquid|fd|debt)\b/i.test(q)) {
    return `**Emergency Fund Blueprint**\nKeep **6 months of essential expenses** in a **Liquid Mutual Fund** or sweep-in FD before taking high equity risk. Liquid funds typically deliver ~6–7% p.a. with instant redemption up to ₹50,000/day and minimal volatility.`;
  }

  // General fallback for any other question
  return `Here is how I can help with **"${question}"**:\n\nI can answer any financial, market, or "what-if" question — including:\n- **SIP & Lumpsum Math:** *"What if I invest ₹10,000/month for 15 years at 12%?"*\n- **Live Stock Scenarios:** *"What if RELIANCE.NS drops 20%?"* or *"How is TCS.NS trading today?"*\n- **Crash & Recovery Math:** *"What if the market crashes 35%?"*\n- **Insurance, Tax & Strategy:** *"Term life vs ULIP?"*, *"Explain Section 80C & LTCG tax"*`;
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { question, context = {} } = body;

    if (!question || !String(question).trim()) {
      return NextResponse.json({ error: 'Question is required' }, { status: 400 });
    }

    const cleanQuestion = String(question).trim();
    const mathResult = parseFinancialMath(cleanQuestion);
    const detectedSymbol = detectStockSymbol(cleanQuestion) || null;

    let liveQuote = null;
    if (detectedSymbol) {
      try {
        liveQuote = await yahooFinance.quote(detectedSymbol);
      } catch {
        liveQuote = null;
      }
    }

    const answer = buildDeterministicAnswer(cleanQuestion, mathResult, liveQuote, context);

    return NextResponse.json({
      answer,
      source: liveQuote ? 'live-market-engine' : 'quant-engine',
      mathResult,
      liveQuote: liveQuote
        ? {
            symbol: liveQuote.symbol,
            shortName: liveQuote.shortName || liveQuote.symbol,
            price: liveQuote.regularMarketPrice ?? liveQuote.postMarketPrice ?? null,
            prevClose: liveQuote.regularMarketPreviousClose ?? null,
          }
        : null,
    });
  } catch (error) {
    console.error('[API/whatif-bot] Error:', error);
    return NextResponse.json(
      { error: 'Failed to process your question. Please try again.' },
      { status: 500 }
    );
  }
}
