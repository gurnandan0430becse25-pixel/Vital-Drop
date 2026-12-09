'use client';

import { useState, useMemo } from 'react';
import { NumberInput } from '@/components/forms/NumberInput';
import {
  ShieldCheck,
  TrendingUp,
  SlidersHorizontal,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  HeartPulse,
  Umbrella,
  Landmark,
  IndianRupee,
  Clock,
  ArrowUpRight,
} from 'lucide-react';
import {
  RISK_PROFILES,
  FINANCIAL_GOALS,
  generateRecommendations,
  formatINR,
  calculateSipFutureValue,
} from '@/lib/recommenderEngine';

const FUND_FILTERS = ['All', 'Equity', 'ELSS', 'Hybrid', 'Debt'];

export function InsuranceRecommender({ isDark: propIsDark } = {}) {
  const isDark = propIsDark !== undefined ? propIsDark : true;

  // Interactive user profile state
  const [age, setAge] = useState(28);
  const [monthlyIncome, setMonthlyIncome] = useState(100000);
  const [monthlyBudget, setMonthlyBudget] = useState(25000);
  const [dependents, setDependents] = useState(1);
  const [riskAppetite, setRiskAppetite] = useState('moderate');
  const [goal, setGoal] = useState('wealth');
  const [horizon, setHorizon] = useState(10);
  const [hasTermLife, setHasTermLife] = useState(false);
  const [hasHealthCover, setHasHealthCover] = useState(false);

  const [fundFilter, setFundFilter] = useState('All');
  const [activeSection, setActiveSection] = useState('all'); // 'all' | 'funds' | 'insurance'

  const recommendations = useMemo(
    () =>
      generateRecommendations({
        age: Math.max(18, Math.min(70, Number(age) || 28)),
        monthlyIncome: Math.max(10000, Number(monthlyIncome) || 50000),
        monthlyBudget: Math.max(1000, Number(monthlyBudget) || 10000),
        dependents: Math.max(0, Number(dependents) || 0),
        riskAppetite,
        goal,
        horizon: Math.max(1, Math.min(35, Number(horizon) || 5)),
        hasTermLife,
        hasHealthCover,
      }),
    [age, monthlyIncome, monthlyBudget, dependents, riskAppetite, goal, horizon, hasTermLife, hasHealthCover]
  );

  const filteredFunds = useMemo(() => {
    if (fundFilter === 'All') return recommendations.recommendedFunds;
    return recommendations.recommendedFunds.filter((f) => f.category === fundFilter);
  }, [recommendations.recommendedFunds, fundFilter]);

  const cardBg = isDark
    ? 'bg-[#111318]/85 border-white/10 text-white'
    : 'bg-white border-gray-200 text-gray-900 shadow-sm';

  const subCardBg = isDark
    ? 'bg-white/[0.03] border-white/10'
    : 'bg-gray-50/80 border-gray-200';

  const labelCls = `text-[11px] font-semibold uppercase tracking-wider ${
    isDark ? 'text-gray-400' : 'text-gray-500'
  }`;

  const inputCls = `w-full rounded-xl border px-3.5 py-2.5 text-sm font-semibold outline-none transition-all focus:ring-2 ${
    isDark
      ? 'bg-white/5 border-white/10 text-white focus:ring-violet-500/40 focus:border-violet-500/50'
      : 'bg-white border-gray-200 text-gray-900 focus:ring-violet-500/30 focus:border-violet-400'
  }`;

  const { summary, insurancePlans, allocatedPortfolio } = recommendations;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className={`rounded-2xl border p-6 relative overflow-hidden ${cardBg}`}>
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-400 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Personalized Indian Wealth &amp; Protection Engine</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Insurance &amp; Mutual Funds Recommender
            </h2>
            <p className={`text-sm mt-1 max-w-2xl ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Adjust your profile below to get an instant, tailored protection blueprint (Term Life &amp; Health) alongside a goal-aligned Mutual Fund SIP portfolio.
            </p>
          </div>

          <div className="flex items-center gap-2 self-start lg:self-center">
            {[
              { id: 'all', label: 'All Recommendations' },
              { id: 'funds', label: 'Mutual Funds' },
              { id: 'insurance', label: 'Insurance' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveSection(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  activeSection === tab.id
                    ? 'bg-violet-600 text-white shadow-md shadow-violet-600/20'
                    : isDark
                    ? 'bg-white/5 text-gray-300 hover:bg-white/10'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid: Left Profile Controls + Right Summary & Recommendations */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Profile Inputs */}
        <div className={`xl:col-span-4 rounded-2xl border p-5 space-y-5 h-fit ${cardBg}`}>
          <div className="flex items-center gap-2 pb-3 border-b border-gray-200 dark:border-white/10">
            <SlidersHorizontal className="w-4 h-4 text-violet-400" />
            <h3 className="font-semibold text-sm">Your Financial Profile</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label className={labelCls}>Age (Years)</label>
              <NumberInput
                min={18}
                max={70}
                step={1}
                prefix=""
                value={age}
                onChange={(val) => setAge(Number(val))}
              />
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Dependents</label>
              <select
                value={dependents}
                onChange={(e) => setDependents(Number(e.target.value))}
                className={inputCls}
              >
                <option value={0} className={isDark ? 'bg-[#111318]' : ''}>0 (None)</option>
                <option value={1} className={isDark ? 'bg-[#111318]' : ''}>1 Dependent</option>
                <option value={2} className={isDark ? 'bg-[#111318]' : ''}>2 Dependents</option>
                <option value={3} className={isDark ? 'bg-[#111318]' : ''}>3+ Dependents</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className={labelCls}>Monthly Income</label>
              <span className="text-xs font-bold text-emerald-400">{formatINR(monthlyIncome)}/mo</span>
            </div>
            <input
              type="range"
              min={20000}
              max={500000}
              step={5000}
              value={monthlyIncome}
              onChange={(e) => setMonthlyIncome(Number(e.target.value))}
              className="w-full accent-violet-500 cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className={labelCls}>Monthly Surplus for SIP + Cover</label>
              <span className="text-xs font-bold text-violet-400">{formatINR(monthlyBudget)}/mo</span>
            </div>
            <input
              type="range"
              min={2000}
              max={200000}
              step={1000}
              value={monthlyBudget}
              onChange={(e) => setMonthlyBudget(Number(e.target.value))}
              className="w-full accent-violet-500 cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className={labelCls}>Investment Horizon</label>
              <span className="text-xs font-bold text-blue-400">{horizon} Years</span>
            </div>
            <input
              type="range"
              min={1}
              max={30}
              step={1}
              value={horizon}
              onChange={(e) => setHorizon(Number(e.target.value))}
              className="w-full accent-blue-500 cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <label className={labelCls}>Risk Appetite</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {RISK_PROFILES.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRiskAppetite(r.id)}
                  className={`py-2 px-2 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    riskAppetite === r.id
                      ? 'bg-violet-600/20 border-violet-500 text-violet-300'
                      : isDark
                      ? 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className={labelCls}>Primary Goal</label>
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className={inputCls}
            >
              {FINANCIAL_GOALS.map((g) => (
                <option key={g.id} value={g.id} className={isDark ? 'bg-[#111318]' : ''}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-gray-200 dark:border-white/10">
            <label className={labelCls}>Existing Protection</label>
            <label className="flex items-center justify-between text-xs cursor-pointer">
              <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>Already have Term Life Cover</span>
              <input
                type="checkbox"
                checked={hasTermLife}
                onChange={(e) => setHasTermLife(e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
              />
            </label>
            <label className="flex items-center justify-between text-xs cursor-pointer">
              <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>Already have Health Insurance</span>
              <input
                type="checkbox"
                checked={hasHealthCover}
                onChange={(e) => setHasHealthCover(e.target.checked)}
                className="w-4 h-4 accent-emerald-500 rounded cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Right: Output Dashboard */}
        <div className="xl:col-span-8 space-y-6">
          {/* Top KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className={`rounded-2xl border p-4 ${cardBg}`}>
              <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                <span>Recommended Term Cover</span>
                <Umbrella className="w-4 h-4 text-violet-400" />
              </div>
              <div className="text-2xl font-bold">{formatINR(summary.recommendedTermCover)}</div>
              <div className="mt-1 flex items-center gap-1.5 text-[11px]">
                {hasTermLife ? (
                  <span className="text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Existing cover noted
                  </span>
                ) : (
                  <span className="text-amber-400 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Protection gap detected
                  </span>
                )}
              </div>
            </div>

            <div className={`rounded-2xl border p-4 ${cardBg}`}>
              <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                <span>Recommended Health Cover</span>
                <HeartPulse className="w-4 h-4 text-rose-400" />
              </div>
              <div className="text-2xl font-bold">{formatINR(summary.recommendedHealthCover)}</div>
              <div className="mt-1 flex items-center gap-1.5 text-[11px]">
                {hasHealthCover ? (
                  <span className="text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Consider super top-up
                  </span>
                ) : (
                  <span className="text-amber-400 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" /> Essential before equity SIP
                  </span>
                )}
              </div>
            </div>

            <div className={`rounded-2xl border p-4 ${cardBg}`}>
              <div className="flex items-center justify-between text-xs text-gray-400 mb-1">
                <span>Projected {horizon}Y SIP Corpus</span>
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold text-emerald-400">
                {formatINR(summary.totalProjectedCorpus)}
              </div>
              <div className={`mt-1 text-[11px] ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                From {formatINR(summary.totalMonthlySip)}/mo across top 3 funds
              </div>
            </div>
          </div>

          {/* Suggested Monthly SIP Portfolio Split */}
          {activeSection !== 'insurance' && (
            <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-base flex items-center gap-2">
                    <Landmark className="w-4 h-4 text-emerald-400" />
                    Suggested Core SIP Portfolio ({horizon}-Year Horizon)
                  </h3>
                  <p className={`text-xs mt-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    Auto-allocated from your {formatINR(summary.investableSipBudget)}/mo investable surplus
                    {summary.cappedInsuranceBudget > 0 &&
                      ` (after reserving ~${formatINR(summary.cappedInsuranceBudget)}/mo for insurance)`}
                    .
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-gray-400">Total Invested: </span>
                  <span className="text-xs font-bold">{formatINR(summary.totalInvested)}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {allocatedPortfolio.map((fund, idx) => (
                  <div key={fund.id} className={`rounded-xl border p-4 flex flex-col justify-between ${subCardBg}`}>
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-violet-500/15 text-violet-400">
                          #{idx + 1} Pick • {fund.matchScore}% Match
                        </span>
                        <span className="text-xs font-bold text-emerald-400">{fund.cagr5Y}% 5Y</span>
                      </div>
                      <h4 className="font-semibold text-sm leading-snug">{fund.name}</h4>
                      <p className={`text-[11px] mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                        {fund.subCategory} • Exp: {fund.expenseRatio}%
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-gray-200 dark:border-white/10 flex items-end justify-between">
                      <div>
                        <div className="text-[10px] uppercase text-gray-400">Suggested SIP</div>
                        <div className="text-base font-bold">{formatINR(fund.suggestedSip)}/mo</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] uppercase text-gray-400">{horizon}Y Est.</div>
                        <div className="text-sm font-bold text-emerald-400">{formatINR(fund.projectedCorpus)}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Mutual Funds Catalog Ranked by Fit */}
          {activeSection !== 'insurance' && (
            <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h3 className="font-semibold text-base flex items-center gap-2">
                  <IndianRupee className="w-4 h-4 text-violet-400" />
                  All Ranked Mutual Funds
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {FUND_FILTERS.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setFundFilter(cat)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        fundFilter === cat
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : isDark
                          ? 'bg-white/5 text-gray-400 hover:bg-white/10'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {filteredFunds.map((fund) => {
                  const sampleSip = Math.max(fund.minSip, Math.round(summary.investableSipBudget / 3 / 500) * 500);
                  const estVal = calculateSipFutureValue(sampleSip, horizon, fund.cagr5Y);
                  return (
                    <div
                      key={fund.id}
                      className={`rounded-xl border p-4 transition-all ${subCardBg}`}
                    >
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-sm">{fund.name}</span>
                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-400 font-medium">
                              {fund.subCategory}
                            </span>
                            {fund.taxBenefit && (
                              <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-medium">
                                80C Tax Saver
                              </span>
                            )}
                          </div>
                          <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                            {fund.reason}
                          </p>
                          <div className="flex flex-wrap gap-2 pt-1">
                            {fund.highlights.map((h) => (
                              <span
                                key={h}
                                className={`text-[11px] px-2 py-0.5 rounded-md ${
                                  isDark ? 'bg-white/5 text-gray-300' : 'bg-gray-200/70 text-gray-700'
                                }`}
                              >
                                • {h}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-5 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-gray-200 dark:border-white/10">
                          <div className="text-center">
                            <div className="text-[10px] uppercase text-gray-400">3Y / 5Y CAGR</div>
                            <div className="text-sm font-bold text-emerald-400">
                              {fund.cagr3Y}% / {fund.cagr5Y}%
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-[10px] uppercase text-gray-400">Risk</div>
                            <div className="text-xs font-semibold">{fund.risk}</div>
                          </div>
                          <div className="text-right">
                            <div className="text-[10px] uppercase text-gray-400">Match</div>
                            <div className="text-sm font-bold text-violet-400 flex items-center justify-end gap-0.5">
                              {fund.matchScore}% <ArrowUpRight className="w-3.5 h-3.5" />
                            </div>
                            <div className="text-[10px] text-gray-400">
                              {formatINR(sampleSip)}/mo → {formatINR(estVal)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Insurance Recommendations */}
          {activeSection !== 'funds' && (
            <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-base flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-rose-400" />
                  Recommended Insurance Protection Blueprint
                </h3>
                <span className={`text-xs flex items-center gap-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  <Clock className="w-3.5 h-3.5" /> Updated live
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {insurancePlans.map((plan) => (
                  <div key={plan.id} className={`rounded-xl border p-4 flex flex-col justify-between ${subCardBg}`}>
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                            plan.priority === 'Essential'
                              ? 'bg-rose-500/15 text-rose-400'
                              : plan.priority === 'High Priority'
                              ? 'bg-amber-500/15 text-amber-400'
                              : 'bg-emerald-500/15 text-emerald-400'
                          }`}
                        >
                          {plan.priority}
                        </span>
                        <span className="text-xs font-bold text-violet-400">{plan.matchScore}% Fit</span>
                      </div>

                      <div>
                        <h4 className="font-semibold text-sm">{plan.type}</h4>
                        <p className={`text-[11px] mt-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                          e.g. {plan.providerExamples}
                        </p>
                      </div>

                      <p className={`text-xs leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                        {plan.reason}
                      </p>

                      <ul className="space-y-1 pt-1">
                        {plan.features.map((feat) => (
                          <li
                            key={feat}
                            className={`text-[11px] flex items-start gap-1.5 ${
                              isDark ? 'text-gray-400' : 'text-gray-600'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-4 pt-3 border-t border-gray-200 dark:border-white/10 flex items-end justify-between">
                      <div>
                        <div className="text-[10px] uppercase text-gray-400">Ideal Cover</div>
                        <div className="text-base font-bold">{formatINR(plan.recommendedCover)}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] uppercase text-gray-400">Est. Premium</div>
                        <div className="text-sm font-bold text-rose-400">
                          ~{formatINR(plan.estimatedMonthlyPremium)}/mo
                        </div>
                        <div className="text-[10px] text-gray-400">{plan.taxSection}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default InsuranceRecommender;
