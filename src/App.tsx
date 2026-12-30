import { AnimatePresence, motion } from 'framer-motion';
import { Suspense, lazy, useEffect, useState } from 'react';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { HelpCenterModal } from './components/HelpCenterModal';
import { Layout } from './components/Layout';
import { LoadingShimmer } from './components/LoadingShimmer';
import { OnboardingModal } from './components/OnboardingModal';
import { ShareCardModal } from './components/ShareCardModal';
import { StarfieldCanvas } from './components/StarfieldCanvas';
import { ToastHost } from './components/ToastHost';
import { WalletModal } from './components/WalletModal';
import { PSLProvider, usePSL } from './context/PSLContext';

const AdminConsole = lazy(() =>
  import('./modules/AdminConsole').then((m) => ({ default: m.AdminConsole }))
);
const CommandCenter = lazy(() =>
  import('./modules/CommandCenter').then((m) => ({ default: m.CommandCenter }))
);
const CommunityTreasury = lazy(() =>
  import('./modules/CommunityTreasury').then((m) => ({ default: m.CommunityTreasury }))
);
const FoodEnergySovereignty = lazy(() =>
  import('./modules/FoodEnergySovereignty').then((m) => ({ default: m.FoodEnergySovereignty }))
);
const GotongRoyongMap = lazy(() =>
  import('./modules/GotongRoyongMap').then((m) => ({ default: m.GotongRoyongMap }))
);
const MizanVault = lazy(() =>
  import('./modules/MizanVault').then((m) => ({ default: m.MizanVault }))
);
const OfflineMesh = lazy(() =>
  import('./modules/OfflineMesh').then((m) => ({ default: m.OfflineMesh }))
);
const ReputationPassport = lazy(() =>
  import('./modules/ReputationPassport').then((m) => ({ default: m.ReputationPassport }))
);
const ShopAIAgent = lazy(() =>
  import('./modules/ShopAIAgent').then((m) => ({ default: m.ShopAIAgent }))
);
const TimeSkillBank = lazy(() =>
  import('./modules/TimeSkillBank').then((m) => ({ default: m.TimeSkillBank }))
);

function ModuleSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-10 w-2/3 rounded-xl psl-shimmer" />
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="h-28 rounded-xl psl-shimmer" />
        <div className="h-28 rounded-xl psl-shimmer" />
        <div className="h-28 rounded-xl psl-shimmer" />
      </div>
      <div className="h-64 rounded-2xl psl-shimmer" />
    </div>
  );
}

function PSLShell() {
  const { activeModule, isModuleSwitching } = usePSL();
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setBooting(false), 450);
    return () => window.clearTimeout(timer);
  }, []);

  if (booting) {
    return <LoadingShimmer />;
  }

  const renderModule = () => {
    if (isModuleSwitching) return <ModuleSkeleton />;
    switch (activeModule) {
      case 'command':
        return <CommandCenter />;
      case 'vault':
        return <MizanVault />;
      case 'gotong-royong':
        return <GotongRoyongMap />;
      case 'shop-ai':
        return <ShopAIAgent />;
      case 'treasury':
        return <CommunityTreasury />;
      case 'mesh':
        return <OfflineMesh />;
      case 'sovereignty':
        return <FoodEnergySovereignty />;
      case 'skills':
        return <TimeSkillBank />;
      case 'passport':
        return <ReputationPassport />;
      case 'admin':
        return <AdminConsole />;
      default:
        return <CommandCenter />;
    }
  };

  return (
    <div className="relative min-h-screen w-full psl-nebula-bg text-slate-100">
      <StarfieldCanvas />
      <Layout>
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeModule}-${isModuleSwitching ? 'loading' : 'ready'}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            <Suspense fallback={<ModuleSkeleton />}>{renderModule()}</Suspense>
          </motion.div>
        </AnimatePresence>
      </Layout>
      <WalletModal />
      <GlobalSearchModal />
      <ShareCardModal />
      <HelpCenterModal />
      <OnboardingModal />
      <ToastHost />
    </div>
  );
}

export default function App() {
  return (
    <PSLProvider>
      <PSLShell />
    </PSLProvider>
  );
}
