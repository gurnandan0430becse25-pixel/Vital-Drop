'use client';

import { Link } from 'react-router-dom';
import {
  TrendingUp,
  SlidersHorizontal,
  ShieldCheck,
  Briefcase,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

const STEPS = [
  {
    step: '01',
    title: 'Explore Live NSE & BSE Markets',
    description:
      'Track real-time Indian equities, NIFTY 50 & SENSEX benchmarks, interactive candlestick/area charts, and top market movers.',
    href: '/dashboard',
    cta: 'Open Market View',
    icon: TrendingUp,
    accent: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  },
  {
    step: '02',
    title: 'Simulate Crashes & Risk Scenarios',
    description:
      'Run Monte Carlo & crash stress-tests on your portfolio, analyze drawdown resilience, and test "What-If" SIP projections.',
    href: '/risk-sandbox',
    cta: 'Launch Risk Sandbox',
    icon: SlidersHorizontal,
    accent: 'text-violet-400 bg-violet-500/10 border-violet-500/20',
  },
  {
    step: '03',
    title: 'Get Tailored Insurance & Fund Plans',
    description:
      'Calculate Term Life & Health coverage gaps and receive goal-aligned Indian Mutual Fund SIP allocations matched to your risk profile.',
    href: '/recommender',
    cta: 'Open Recommender',
    icon: ShieldCheck,
    accent: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  },
  {
    step: '04',
    title: 'Paper-Trade & Track Live P&L',
    description:
      'Execute virtual buy/sell orders with zero real-money risk, build thematic baskets, and monitor live portfolio P&L.',
    href: '/portfolio',
    cta: 'View Portfolio',
    icon: Briefcase,
    accent: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  },
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="bg-[#0b0b1a] py-24 border-y border-white/5 relative overflow-hidden"
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-screen-xl mx-auto px-6 sm:px-8 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-xs font-semibold text-violet-400 mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>How Vital Drop Works</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mb-4">
            From Market Research to{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-emerald-400">
              Confident Investing
            </span>
          </h2>
          <p className="text-gray-400 text-base leading-relaxed">
            Four integrated workflows built for Indian retail investors — combining live NSE/BSE data, risk simulation, protection planning, and virtual trading.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 flex flex-col justify-between hover:border-violet-500/40 hover:bg-white/[0.05] transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center ${item.accent}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-mono font-bold text-gray-500">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-400 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <Link
                  to={item.href}
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300 group-hover:text-white transition-colors"
                >
                  <span>{item.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default HowItWorksSection;
