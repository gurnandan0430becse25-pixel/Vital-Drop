'use client';

import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { useStockStore } from '@/store/stockStore';
import { PageHeader } from '../layout/PageHeader';
import { InsuranceRecommender } from '../InsuranceRecommender/InsuranceRecommender';

/**
 * RecommenderPage — Dedicated Full Page Route (/recommender)
 */
export function RecommenderPage() {
  const { theme } = useStockStore();
  const isDark = theme === 'dark';

  return (
    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <PageHeader
        title="Insurance & Mutual Funds Recommender"
        description="Personalized Indian Term Life, Health Insurance, and Mutual Fund SIP recommendations tailored to your profile."
        steps={[
          'Fill in your age, dependents, income, and coverage or SIP goals.',
          'Generate tailored Term Life, Health Insurance, and Mutual Fund picks.',
          'Compare suggested plans and estimated premiums or SIP returns.',
        ]}
        icon={ShieldCheck}
        badge="SMART"
        badgeColor="bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
      />
      <InsuranceRecommender isDark={isDark} />
    </div>
  );
}

export default RecommenderPage;
