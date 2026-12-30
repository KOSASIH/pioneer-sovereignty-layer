import { AnimatePresence, motion } from 'framer-motion';
import { Suspense, lazy, useEffect, useState } from 'react';
import { AccessibilityModal } from './components/AccessibilityModal';
import { AIGuardianAssistant } from './components/AIGuardianAssistant';
import { FeedbackWidget } from './components/FeedbackWidget';
import { FirstRunModal } from './components/FirstRunModal';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { HelpCenterModal } from './components/HelpCenterModal';
import { Layout } from './components/Layout';
import { LazyModuleFallback } from './components/LazyModuleFallback';
import { LoadingShimmer } from './components/LoadingShimmer';
import { ModuleErrorBoundary } from './components/ModuleErrorBoundary';
import { OnboardingModal } from './components/OnboardingModal';
import { ShareCardModal } from './components/ShareCardModal';
import { StarfieldCanvas } from './components/StarfieldCanvas';
import { ToastHost } from './components/ToastHost';
import { WalletModal } from './components/WalletModal';
import { PSLProvider, usePSL } from './context/PSLContext';
import { NAV_ITEMS, pickNavLabel } from './i18n/translations';

const AdminConsole = lazy(() =>
  import('./modules/AdminConsole').then((m) => ({ default: m.AdminConsole }))
);
const AmbassadorHub = lazy(() =>
  import('./modules/AmbassadorHub').then((m) => ({ default: m.AmbassadorHub }))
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
const GovernanceHub = lazy(() =>
  import('./modules/GovernanceHub').then((m) => ({ default: m.GovernanceHub }))
);
const GuardianNetwork = lazy(() =>
  import('./modules/GuardianNetwork').then((m) => ({ default: m.GuardianNetwork }))
);
const ImpactDashboard = lazy(() =>
  import('./modules/ImpactDashboard').then((m) => ({ default: m.ImpactDashboard }))
);
const MizanVault = lazy(() =>
  import('./modules/MizanVault').then((m) => ({ default: m.MizanVault }))
);
const MovementKit = lazy(() =>
  import('./modules/MovementKit').then((m) => ({ default: m.MovementKit }))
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
const ShopOnboardingKit = lazy(() =>
  import('./modules/ShopOnboardingKit').then((m) => ({ default: m.ShopOnboardingKit }))
);
const TimeSkillBank = lazy(() =>
  import('./modules/TimeSkillBank').then((m) => ({ default: m.TimeSkillBank }))
);
const VillageFederation = lazy(() =>
  import('./modules/VillageFederation').then((m) => ({ default: m.VillageFederation }))
);
const PriceOracle = lazy(() =>
  import('./modules/PriceOracle').then((m) => ({ default: m.PriceOracle }))
);
const TrustCredit = lazy(() =>
  import('./modules/TrustCredit').then((m) => ({ default: m.TrustCredit }))
);
const GotongRoyongLogistics = lazy(() =>
  import('./modules/GotongRoyongLogistics').then((m) => ({ default: m.GotongRoyongLogistics }))
);
const SovereignAcademy = lazy(() =>
  import('./modules/SovereignAcademy').then((m) => ({ default: m.SovereignAcademy }))
);
const HealthMutualAid = lazy(() =>
  import('./modules/HealthMutualAid').then((m) => ({ default: m.HealthMutualAid }))
);
const CivilizationAnalytics = lazy(() =>
  import('./modules/CivilizationAnalytics').then((m) => ({ default: m.CivilizationAnalytics }))
);
const OpenProtocol = lazy(() =>
  import('./modules/OpenProtocol').then((m) => ({ default: m.OpenProtocol }))
);
const PluginMarketplace = lazy(() =>
  import('./modules/PluginMarketplace').then((m) => ({ default: m.PluginMarketplace }))
);
const InteroperabilityManifesto = lazy(() =>
  import('./modules/InteroperabilityManifesto').then((m) => ({
    default: m.InteroperabilityManifesto,
  }))
);
const SafetyCenter = lazy(() =>
  import('./modules/SafetyCenter').then((m) => ({ default: m.SafetyCenter }))
);
const OfflineSyncCenter = lazy(() =>
  import('./modules/OfflineSyncCenter').then((m) => ({ default: m.OfflineSyncCenter }))
);
const LaunchReadiness = lazy(() =>
  import('./modules/LaunchReadiness').then((m) => ({ default: m.LaunchReadiness }))
);
const LegalPages = lazy(() =>
  import('./modules/LegalPages').then((m) => ({ default: m.LegalPages }))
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
  const { activeModule, setActiveModule, isModuleSwitching, language, resetDemoData } = usePSL();
  const [booting, setBooting] = useState(true);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setBooting(false), 450);
    return () => window.clearTimeout(timer);
  }, []);

  if (booting) {
    return <LoadingShimmer />;
  }

  const currentNavItem = NAV_ITEMS.find((n) => n.id === activeModule);
  const activeModuleName = currentNavItem ? pickNavLabel(currentNavItem, language) : activeModule;

  const renderModule = () => {
    if (isModuleSwitching) return <ModuleSkeleton />;
    switch (activeModule) {
      case 'command':
        return <CommandCenter />;
      case 'impact':
        return <ImpactDashboard />;
      case 'vault':
        return <MizanVault />;
      case 'passport':
        return <ReputationPassport />;
      case 'guardians':
        return <GuardianNetwork />;
      case 'federation':
        return <VillageFederation />;
      case 'ambassador':
        return <AmbassadorHub />;
      case 'kit':
        return <MovementKit />;
      case 'gotong-royong':
        return <GotongRoyongMap />;
      case 'shop-ai':
        return <ShopAIAgent />;
      case 'shop-kit':
        return <ShopOnboardingKit />;
      case 'skills':
        return <TimeSkillBank />;
      case 'treasury':
        return <CommunityTreasury />;
      case 'sovereignty':
        return <FoodEnergySovereignty />;
      case 'mesh':
        return <OfflineMesh />;
      case 'governance':
        return <GovernanceHub />;
      case 'oracle':
        return <PriceOracle />;
      case 'credit':
        return <TrustCredit />;
      case 'logistics':
        return <GotongRoyongLogistics />;
      case 'academy':
        return <SovereignAcademy />;
      case 'health':
        return <HealthMutualAid />;
      case 'analytics':
        return <CivilizationAnalytics />;
      case 'protocol':
        return <OpenProtocol />;
      case 'plugins':
        return <PluginMarketplace />;
      case 'manifesto':
        return <InteroperabilityManifesto />;
      case 'safety':
        return <SafetyCenter />;
      case 'sync':
        return <OfflineSyncCenter />;
      case 'readiness':
        return <LaunchReadiness />;
      case 'legal':
        return <LegalPages />;
      case 'admin':
        return <AdminConsole />;
      default:
        console.warn(`[PSL] Unhandled module "${String(activeModule)}" — falling back to Command Center.`);
        return <CommandCenter />;
    }
  };

  return (
    <div className="relative min-h-screen w-full psl-nebula-bg text-slate-100">
      <StarfieldCanvas />
      <Layout>
        <AnimatePresence mode="wait">
          <motion.div
            key={`${activeModule}-${reloadNonce}-${isModuleSwitching ? 'loading' : 'ready'}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            <ModuleErrorBoundary
              key={`${activeModule}-${reloadNonce}`}
              moduleName={activeModuleName}
              language={language}
              onReloadModule={() => setReloadNonce((n) => n + 1)}
              onGoHome={() => {
                setActiveModule('command');
                setReloadNonce((n) => n + 1);
              }}
              onResetDemoData={() => {
                resetDemoData();
                setActiveModule('command');
                setReloadNonce((n) => n + 1);
              }}
            >
              <Suspense
                fallback={
                  <LazyModuleFallback
                    moduleName={activeModuleName}
                    language={language}
                    onRetry={() => setReloadNonce((n) => n + 1)}
                    onGoHome={() => {
                      setActiveModule('command');
                      setReloadNonce((n) => n + 1);
                    }}
                    onResetDemoData={() => {
                      resetDemoData();
                      setActiveModule('command');
                      setReloadNonce((n) => n + 1);
                    }}
                  />
                }
              >
                {renderModule()}
              </Suspense>
            </ModuleErrorBoundary>
          </motion.div>
        </AnimatePresence>
      </Layout>
      <WalletModal />
      <GlobalSearchModal />
      <ShareCardModal />
      <HelpCenterModal />
      <AccessibilityModal />
      <OnboardingModal />
      <FirstRunModal />
      <FeedbackWidget />
      <AIGuardianAssistant />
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
