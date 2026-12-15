'use client';

import React from 'react';
import { Bot } from 'lucide-react';
import { useStockStore } from '@/store/stockStore';
import { PageHeader } from '../layout/PageHeader';
import { WhatIfSimulator } from '../WhatIfSimulator/WhatIfSimulator';

/**
 * WhatIfBotPage — Dedicated Full Page Route (/what-if-bot)
 */
export function WhatIfBotPage() {
  const { theme } = useStockStore();
  const isDark = theme === 'dark';

  return (
    <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <PageHeader
        title="What-If AI Bot"
        description="Ask any investment, live stock crash, SIP compounding, insurance, or tax question and get instant data-grounded answers."
        steps={[
          'Type a question or pick a suggested prompt in the chat box.',
          'Review the data-grounded breakdown and scenario numbers.',
          'Ask follow-up questions to refine assumptions or compare options.',
        ]}
        icon={Bot}
        badge="AI BOT"
        badgeColor="bg-fuchsia-500/15 text-fuchsia-400 border-fuchsia-500/30"
      />
      <WhatIfSimulator isDark={isDark} />
    </div>
  );
}

export default WhatIfBotPage;
