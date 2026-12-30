import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ACTIVITY_FEED,
  INITIAL_MESH_NODES,
  INITIAL_MESH_TRANSACTIONS,
  INITIAL_NEEDS,
  INITIAL_PIONEERS,
  INITIAL_SCAM_REPORTS,
  INITIAL_SHOP_CREDITS,
  INITIAL_SHOP_PRODUCTS,
  INITIAL_SKILLS,
  INITIAL_TREASURY_PROJECTS,
  INITIAL_WALLET_TXS,
  SIMULATED_LIVE_EVENTS,
} from '../data/seedData';
import {
  ActivityEvent,
  Language,
  MeshNode,
  MeshTransaction,
  ModuleId,
  NeedItem,
  Pioneer,
  ScamCategory,
  ScamReport,
  ShopCreditEntry,
  ShopProduct,
  SkillBooking,
  SkillListing,
  ToastMessage,
  TreasuryProject,
  WalletTransaction,
} from '../types';

const STORAGE_KEY = 'psl_mizan_state_v1';

interface PersistedState {
  language: Language;
  walletBalance: number;
  walletTxs: WalletTransaction[];
  pioneers: Pioneer[];
  scamReports: ScamReport[];
  needs: NeedItem[];
  shopProducts: ShopProduct[];
  shopCredits: ShopCreditEntry[];
  treasuryProjects: TreasuryProject[];
  meshOnline: boolean;
  meshNodes: MeshNode[];
  meshTransactions: MeshTransaction[];
  skills: SkillListing[];
  skillBookings: SkillBooking[];
  piCirculating: number;
}

const DEFAULT_PERSISTED: PersistedState = {
  language: 'en',
  walletBalance: 248.75,
  walletTxs: INITIAL_WALLET_TXS,
  pioneers: INITIAL_PIONEERS,
  scamReports: INITIAL_SCAM_REPORTS,
  needs: INITIAL_NEEDS,
  shopProducts: INITIAL_SHOP_PRODUCTS,
  shopCredits: INITIAL_SHOP_CREDITS,
  treasuryProjects: INITIAL_TREASURY_PROJECTS,
  meshOnline: true,
  meshNodes: INITIAL_MESH_NODES,
  meshTransactions: INITIAL_MESH_TRANSACTIONS,
  skills: INITIAL_SKILLS,
  skillBookings: [],
  piCirculating: 184620.5,
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_PERSISTED,
      ...parsed,
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

interface PSLContextValue extends PersistedState {
  activeModule: ModuleId;
  setActiveModule: (module: ModuleId) => void;
  setLanguage: (lang: Language) => void;
  activityFeed: ActivityEvent[];
  toasts: ToastMessage[];
  pushToast: (title: string, description?: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  walletModalOpen: boolean;
  setWalletModalOpen: (open: boolean) => void;
  searchModalOpen: boolean;
  setSearchModalOpen: (open: boolean) => void;
  adminAuthenticated: boolean;
  loginAdmin: (passcode: string) => boolean;
  logoutAdmin: () => void;
  // Actions
  sendPi: (recipient: string, amount: number, memo: string) => boolean;
  receivePi: (sender: string, amount: number, memo: string) => void;
  addScamReport: (targetHandle: string, category: ScamCategory, description: string) => void;
  updateScamReportStatus: (id: string, status: ScamReport['status']) => void;
  verifyPioneer: (id: string) => void;
  vouchPioneer: (id: string) => void;
  addNeed: (need: Omit<NeedItem, 'id' | 'status' | 'createdAt' | 'coordinates'>) => void;
  offerHelpOnNeed: (needId: string) => void;
  payNeed: (needId: string) => boolean;
  deleteNeed: (needId: string) => void;
  recordShopSale: (productId: string, qty: number, viaPi: boolean, negotiatedPricePi?: number) => void;
  restockProduct: (productId: string, qty: number) => void;
  settleShopCredit: (creditId: string) => void;
  stakeProject: (projectId: string, amountPi: number) => boolean;
  voteSupervision: (projectId: string, approve: boolean) => void;
  toggleMeshOnline: () => void;
  sendMeshTransaction: (from: string, to: string, amountPi: number, memo: string) => void;
  syncMeshQueue: () => void;
  bookSkill: (skillId: string, hours: number, note: string) => boolean;
  selectedPioneerId: string;
  setSelectedPioneerId: (id: string) => void;
}

const PSLContext = createContext<PSLContextValue | null>(null);

export function PSLProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [activeModule, setActiveModule] = useState<ModuleId>('command');
  const [activityFeed, setActivityFeed] = useState<ActivityEvent[]>(INITIAL_ACTIVITY_FEED);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [walletModalOpen, setWalletModalOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [adminAuthenticated, setAdminAuthenticated] = useState(false);
  const [selectedPioneerId, setSelectedPioneerId] = useState(INITIAL_PIONEERS[0].id);

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, description?: string, tone: ToastMessage['tone'] = 'violet') => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const pushActivity = useCallback((event: Omit<ActivityEvent, 'id' | 'timestamp'>) => {
    const newEvent: ActivityEvent = {
      ...event,
      id: `ac-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      timestamp: 'Just now',
    };
    setActivityFeed((prev) => [newEvent, ...prev.slice(0, 14)]);
  }, []);

  // Stream simulated live events every few seconds
  useEffect(() => {
    let idx = 0;
    const timer = window.setInterval(() => {
      const tpl = SIMULATED_LIVE_EVENTS[idx % SIMULATED_LIVE_EVENTS.length];
      idx += 1;
      const now = new Date();
      const timeLabel = `${now.getHours().toString().padStart(2, '0')}:${now
        .getMinutes()
        .toString()
        .padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
      setActivityFeed((prev) => [
        { ...tpl, id: `live-${Date.now()}`, timestamp: timeLabel },
        ...prev.slice(0, 14),
      ]);
      if (tpl.amountPi) {
        setState((prev) => ({
          ...prev,
          piCirculating: Number((prev.piCirculating + (tpl.amountPi ?? 0) * 0.35).toFixed(2)),
        }));
      }
    }, 5200);
    return () => window.clearInterval(timer);
  }, []);

  // Keyboard shortcut Cmd/Ctrl+K for search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchModalOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setSearchModalOpen(false);
        setWalletModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const setLanguage = useCallback((language: Language) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const loginAdmin = useCallback(
    (passcode: string) => {
      if (passcode.trim().length > 0) {
        setAdminAuthenticated(true);
        pushToast('Admin session unlocked', 'Demo mode accepts any passcode. Production reads ADMIN_PASSCODE env.', 'cyan');
        return true;
      }
      pushToast('Passcode required', 'Enter any passcode for the demo console.', 'rose');
      return false;
    },
    [pushToast]
  );

  const logoutAdmin = useCallback(() => {
    setAdminAuthenticated(false);
    pushToast('Admin session locked', undefined, 'violet');
  }, [pushToast]);

  const sendPi = useCallback(
    (recipient: string, amount: number, memo: string) => {
      if (amount <= 0 || amount > state.walletBalance) {
        pushToast('Insufficient Pi balance', `Available: ${state.walletBalance.toFixed(2)} Pi`, 'rose');
        return false;
      }
      const now = new Date();
      const tx: WalletTransaction = {
        id: `wt-${Date.now()}`,
        direction: 'out',
        counterparty: recipient,
        amountPi: amount,
        memo: memo || 'Sovereign transfer',
        timestamp: now.toISOString().slice(0, 16).replace('T', ' '),
        channel: state.meshOnline ? 'Online' : 'Offline Mesh',
      };
      setState((prev) => ({
        ...prev,
        walletBalance: Number((prev.walletBalance - amount).toFixed(2)),
        walletTxs: [tx, ...prev.walletTxs],
        piCirculating: Number((prev.piCirculating + amount).toFixed(2)),
      }));
      pushActivity({
        category: 'commerce',
        message: `Sent ${amount.toFixed(2)} Pi to ${recipient}`,
        messageId: `Mengirim ${amount.toFixed(2)} Pi ke ${recipient}`,
        location: state.meshOnline ? 'Global Relay' : 'Offline Mesh',
        amountPi: amount,
      });
      pushToast(
        `Sent ${amount.toFixed(2)} Pi`,
        `To ${recipient} via ${state.meshOnline ? 'MIZAN Ledger' : 'Offline Mesh Queue'}`,
        'emerald'
      );
      return true;
    },
    [pushActivity, pushToast, state.meshOnline, state.walletBalance]
  );

  const receivePi = useCallback(
    (sender: string, amount: number, memo: string) => {
      if (amount <= 0) return;
      const now = new Date();
      const tx: WalletTransaction = {
        id: `wt-${Date.now()}`,
        direction: 'in',
        counterparty: sender,
        amountPi: amount,
        memo: memo || 'Incoming settlement',
        timestamp: now.toISOString().slice(0, 16).replace('T', ' '),
        channel: state.meshOnline ? 'Online' : 'Offline Mesh',
      };
      setState((prev) => ({
        ...prev,
        walletBalance: Number((prev.walletBalance + amount).toFixed(2)),
        walletTxs: [tx, ...prev.walletTxs],
      }));
      pushToast(`Received ${amount.toFixed(2)} Pi`, `From ${sender}`, 'cyan');
    },
    [pushToast, state.meshOnline]
  );

  const addScamReport = useCallback(
    (targetHandle: string, category: ScamCategory, description: string) => {
      const report: ScamReport = {
        id: `sr-${Date.now()}`,
        targetHandle: targetHandle.startsWith('@') ? targetHandle : `@${targetHandle}`,
        reporterHandle: '@deden.luragung',
        category,
        description,
        timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
        status: 'Open',
      };
      setState((prev) => ({
        ...prev,
        scamReports: [report, ...prev.scamReports],
      }));
      pushActivity({
        category: 'trust',
        message: `Scam shield report filed against ${report.targetHandle}`,
        messageId: `Laporan perisai penipuan diajukan untuk ${report.targetHandle}`,
        location: 'MIZAN Vault',
      });
      pushToast('Scam report submitted', `${report.targetHandle} queued for MIZAN review.`, 'gold');
    },
    [pushActivity, pushToast]
  );

  const updateScamReportStatus = useCallback(
    (id: string, status: ScamReport['status']) => {
      setState((prev) => ({
        ...prev,
        scamReports: prev.scamReports.map((r) => (r.id === id ? { ...r, status } : r)),
      }));
      pushToast(`Report marked ${status}`, undefined, status === 'Resolved' ? 'emerald' : 'violet');
    },
    [pushToast]
  );

  const verifyPioneer = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        pioneers: prev.pioneers.map((p) =>
          p.id === id
            ? {
                ...p,
                kycStatus: 'Verified',
                scamShieldStatus: 'Clean',
                trustScore: Math.min(1000, p.trustScore + 95),
              }
            : p
        ),
      }));
      pushToast('Pioneer KYC verified', 'Trust score updated in MIZAN Vault.', 'emerald');
    },
    [pushToast]
  );

  const vouchPioneer = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        pioneers: prev.pioneers.map((p) =>
          p.id === id
            ? {
                ...p,
                vouchedBy: p.vouchedBy + 1,
                trustScore: Math.min(1000, p.trustScore + 4),
              }
            : p
        ),
      }));
      pushToast('Human vouch recorded', 'Peer attestation added to MIZAN graph (+4 score).', 'cyan');
    },
    [pushToast]
  );

  const addNeed = useCallback(
    (need: Omit<NeedItem, 'id' | 'status' | 'createdAt' | 'coordinates'>) => {
      const locCoords: Record<string, { x: number; y: number }> = {
        Luragung: { x: 64 + Math.random() * 10 - 5, y: 58 + Math.random() * 8 - 4 },
        Kuningan: { x: 46 + Math.random() * 8 - 4, y: 52 + Math.random() * 8 - 4 },
        Cirebon: { x: 56 + Math.random() * 8 - 4, y: 24 + Math.random() * 8 - 4 },
        Majalengka: { x: 26 + Math.random() * 8 - 4, y: 34 + Math.random() * 8 - 4 },
        Ciamis: { x: 38 + Math.random() * 8 - 4, y: 80 + Math.random() * 6 - 3 },
      };
      const item: NeedItem = {
        ...need,
        id: `n-${Date.now()}`,
        status: 'Open',
        createdAt: 'Just now',
        coordinates: locCoords[need.location] ?? { x: 50, y: 50 },
      };
      setState((prev) => ({ ...prev, needs: [item, ...prev.needs] }));
      pushActivity({
        category: 'needs',
        message: `New need posted in ${need.location}: ${need.title}`,
        messageId: `Kebutuhan baru di ${need.location}: ${need.titleId}`,
        location: need.location,
        amountPi: need.rewardPi,
      });
      pushToast('Need published', `Visible on the ${need.location} Gotong Royong map.`, 'cyan');
    },
    [pushActivity, pushToast]
  );

  const offerHelpOnNeed = useCallback(
    (needId: string) => {
      setState((prev) => ({
        ...prev,
        needs: prev.needs.map((n) =>
          n.id === needId ? { ...n, status: 'Matched', helperName: 'You (@deden.luragung)' } : n
        ),
      }));
      pushToast('Matchmaking complete', 'You offered help. Ready for Pi settlement.', 'violet');
    },
    [pushToast]
  );

  const payNeed = useCallback(
    (needId: string) => {
      const target = state.needs.find((n) => n.id === needId);
      if (!target) return false;
      if (state.walletBalance < target.rewardPi) {
        pushToast('Insufficient Pi balance', `Need ${target.rewardPi.toFixed(2)} Pi to settle.`, 'rose');
        return false;
      }
      setState((prev) => ({
        ...prev,
        walletBalance: Number((prev.walletBalance - target.rewardPi).toFixed(2)),
        walletTxs: [
          {
            id: `wt-${Date.now()}`,
            direction: 'out',
            counterparty: target.requesterName,
            amountPi: target.rewardPi,
            memo: `Gotong Royong: ${target.title}`,
            timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
            channel: prev.meshOnline ? 'Online' : 'Offline Mesh',
          },
          ...prev.walletTxs,
        ],
        needs: prev.needs.map((n) => (n.id === needId ? { ...n, status: 'Completed' } : n)),
      }));
      pushActivity({
        category: 'needs',
        message: `Settled ${target.rewardPi.toFixed(2)} Pi for ${target.title}`,
        messageId: `Menyelesaikan ${target.rewardPi.toFixed(2)} Pi untuk ${target.titleId}`,
        location: target.location,
        amountPi: target.rewardPi,
      });
      pushToast('Settlement complete', `${target.rewardPi.toFixed(2)} Pi paid for Gotong Royong request.`, 'emerald');
      return true;
    },
    [pushActivity, pushToast, state.needs, state.walletBalance]
  );

  const deleteNeed = useCallback(
    (needId: string) => {
      setState((prev) => ({
        ...prev,
        needs: prev.needs.filter((n) => n.id !== needId),
      }));
      pushToast('Need removed', 'Moderated from the live board.', 'violet');
    },
    [pushToast]
  );

  const recordShopSale = useCallback(
    (productId: string, qty: number, viaPi: boolean, negotiatedPricePi?: number) => {
      const prod = state.shopProducts.find((p) => p.id === productId);
      if (!prod) return;
      const unitPi = negotiatedPricePi ?? prod.pricePi;
      const totalPi = Number((unitPi * qty).toFixed(2));
      setState((prev) => ({
        ...prev,
        shopProducts: prev.shopProducts.map((p) =>
          p.id === productId
            ? { ...p, stock: Math.max(0, p.stock - qty), soldToday: p.soldToday + qty }
            : p
        ),
        walletBalance: viaPi ? Number((prev.walletBalance + totalPi).toFixed(2)) : prev.walletBalance,
        piCirculating: viaPi ? Number((prev.piCirculating + totalPi).toFixed(2)) : prev.piCirculating,
      }));
      pushToast(
        `Sale recorded (${viaPi ? 'Pi' : 'Cash'})`,
        `${qty}x ${prod.name} · ${totalPi.toFixed(2)} Pi eq.`,
        viaPi ? 'emerald' : 'gold'
      );
    },
    [pushToast, state.shopProducts]
  );

  const restockProduct = useCallback(
    (productId: string, qty: number) => {
      setState((prev) => ({
        ...prev,
        shopProducts: prev.shopProducts.map((p) =>
          p.id === productId ? { ...p, stock: p.stock + qty } : p
        ),
      }));
      pushToast('Inventory restocked', `Added +${qty} units to Warung Berkah.`, 'cyan');
    },
    [pushToast]
  );

  const settleShopCredit = useCallback(
    (creditId: string) => {
      const entry = state.shopCredits.find((c) => c.id === creditId);
      if (!entry) return;
      setState((prev) => ({
        ...prev,
        walletBalance: Number((prev.walletBalance + entry.amountPi).toFixed(2)),
        shopCredits: prev.shopCredits.map((c) =>
          c.id === creditId ? { ...c, status: 'Settled' } : c
        ),
      }));
      pushToast('Credit tab settled', `${entry.customerName} repaid ${entry.amountPi.toFixed(2)} Pi.`, 'emerald');
    },
    [pushToast, state.shopCredits]
  );

  const stakeProject = useCallback(
    (projectId: string, amountPi: number) => {
      if (amountPi <= 0 || amountPi > state.walletBalance) {
        pushToast('Cannot stake Pi', 'Check your available wallet balance.', 'rose');
        return false;
      }
      const proj = state.treasuryProjects.find((p) => p.id === projectId);
      if (!proj) return false;
      setState((prev) => ({
        ...prev,
        walletBalance: Number((prev.walletBalance - amountPi).toFixed(2)),
        walletTxs: [
          {
            id: `wt-${Date.now()}`,
            direction: 'out',
            counterparty: proj.title,
            amountPi,
            memo: 'Community treasury stake',
            timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
            channel: 'Online',
          },
          ...prev.walletTxs,
        ],
        treasuryProjects: prev.treasuryProjects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                fundedPi: p.fundedPi + amountPi,
                contributors: p.userStakedPi === 0 ? p.contributors + 1 : p.contributors,
                userStakedPi: Number((p.userStakedPi + amountPi).toFixed(2)),
              }
            : p
        ),
      }));
      pushActivity({
        category: 'treasury',
        message: `Staked ${amountPi.toFixed(2)} Pi into ${proj.title}`,
        messageId: `Staking ${amountPi.toFixed(2)} Pi ke ${proj.titleId}`,
        location: proj.location,
        amountPi,
      });
      pushToast('Stake confirmed', `${amountPi.toFixed(2)} Pi backing ${proj.title}.`, 'gold');
      return true;
    },
    [pushActivity, pushToast, state.treasuryProjects, state.walletBalance]
  );

  const voteSupervision = useCallback(
    (projectId: string, approve: boolean) => {
      setState((prev) => ({
        ...prev,
        treasuryProjects: prev.treasuryProjects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                supervisionYes: approve ? p.supervisionYes + 1 : p.supervisionYes,
                supervisionTotal: p.supervisionTotal + 1,
              }
            : p
        ),
      }));
      pushToast(
        approve ? 'Supervision vote: Approved' : 'Supervision vote: Flagged',
        'Recorded in community ledger.',
        approve ? 'emerald' : 'gold'
      );
    },
    [pushToast]
  );

  const toggleMeshOnline = useCallback(() => {
    setState((prev) => {
      const next = !prev.meshOnline;
      pushToast(
        next ? 'Internet restored' : 'Internet disconnected',
        next
          ? 'Ready to sync queued offline transactions.'
          : 'Bluetooth, Local WiFi & LoRa mesh remain active.',
        next ? 'cyan' : 'gold'
      );
      return { ...prev, meshOnline: next };
    });
  }, [pushToast]);

  const sendMeshTransaction = useCallback(
    (from: string, to: string, amountPi: number, memo: string) => {
      const now = new Date();
      const timestamp = `${now.getHours().toString().padStart(2, '0')}:${now
        .getMinutes()
        .toString()
        .padStart(2, '0')}`;
      const hopPath = from === to ? [from] : [from, 'Luragung Hub', to];
      const tx: MeshTransaction = {
        id: `mt-${Date.now()}`,
        from,
        to,
        amountPi,
        memo: memo || 'Offline peer trade',
        timestamp,
        status: state.meshOnline ? 'Settled' : 'Queued Offline',
        hopPath,
      };
      setState((prev) => ({
        ...prev,
        meshTransactions: [tx, ...prev.meshTransactions],
        meshNodes: prev.meshNodes.map((n) =>
          n.label === from && !prev.meshOnline ? { ...n, queuedCount: n.queuedCount + 1 } : n
        ),
      }));
      pushActivity({
        category: 'mesh',
        message: `${from} → ${to} (${amountPi.toFixed(2)} Pi) ${state.meshOnline ? 'settled' : 'queued offline'}`,
        messageId: `${from} → ${to} (${amountPi.toFixed(2)} Pi) ${state.meshOnline ? 'selesai' : 'antri offline'}`,
        location: 'Mesh Layer',
        amountPi,
      });
      pushToast(
        state.meshOnline ? 'Mesh transaction settled' : 'Queued on local mesh',
        `${from} → ${to} · ${amountPi.toFixed(2)} Pi`,
        state.meshOnline ? 'emerald' : 'gold'
      );
    },
    [pushActivity, pushToast, state.meshOnline]
  );

  const syncMeshQueue = useCallback(() => {
    const queuedCount = state.meshTransactions.filter((t) => t.status === 'Queued Offline').length;
    if (queuedCount === 0) {
      pushToast('Mesh queue empty', 'All peer settlements are already finalized.', 'cyan');
      return;
    }
    setState((prev) => ({
      ...prev,
      meshOnline: true,
      meshTransactions: prev.meshTransactions.map((t) =>
        t.status === 'Queued Offline' ? { ...t, status: 'Settled' } : t
      ),
      meshNodes: prev.meshNodes.map((n) => ({ ...n, queuedCount: 0 })),
    }));
    pushActivity({
      category: 'mesh',
      message: `Synced & settled ${queuedCount} offline mesh transactions`,
      messageId: `Menyinkronkan & menyelesaikan ${queuedCount} transaksi mesh offline`,
      location: 'West Java Relay',
    });
    pushToast(
      `Synced ${queuedCount} transactions`,
      'Offline queue finalized across MIZAN Vault ledger.',
      'emerald'
    );
  }, [pushActivity, pushToast, state.meshTransactions]);

  const bookSkill = useCallback(
    (skillId: string, hours: number, note: string) => {
      const skill = state.skills.find((s) => s.id === skillId);
      if (!skill) return false;
      const totalPi = Number((skill.ratePiPerHour * hours).toFixed(2));
      if (totalPi > state.walletBalance) {
        pushToast('Insufficient Pi balance', `Booking requires ${totalPi.toFixed(2)} Pi.`, 'rose');
        return false;
      }
      const booking: SkillBooking = {
        id: `bk-${Date.now()}`,
        skillId,
        providerName: skill.name,
        profession: skill.profession,
        hours,
        totalPi,
        bookedAt: new Date().toISOString().slice(0, 16).replace('T', ' '),
        slot: skill.nextSlot,
        note: note || 'Scheduled via Time & Skill Bank',
      };
      setState((prev) => ({
        ...prev,
        walletBalance: Number((prev.walletBalance - totalPi).toFixed(2)),
        walletTxs: [
          {
            id: `wt-${Date.now()}`,
            direction: 'out',
            counterparty: skill.name,
            amountPi: totalPi,
            memo: `Skill Bank: ${hours}h ${skill.profession}`,
            timestamp: new Date().toISOString().slice(0, 16).replace('T', ' '),
            channel: prev.meshOnline ? 'Online' : 'Offline Mesh',
          },
          ...prev.walletTxs,
        ],
        skills: prev.skills.map((s) =>
          s.id === skillId
            ? {
                ...s,
                hoursAvailable: Math.max(0, s.hoursAvailable - hours),
                completedSessions: s.completedSessions + 1,
              }
            : s
        ),
        skillBookings: [booking, ...prev.skillBookings],
      }));
      pushActivity({
        category: 'skills',
        message: `Booked ${hours}h with ${skill.name} (${skill.profession})`,
        messageId: `Memesan ${hours} jam bersama ${skill.name}`,
        location: skill.location,
        amountPi: totalPi,
      });
      pushToast('Session booked', `${hours}h with ${skill.name} · ${totalPi.toFixed(2)} Pi`, 'emerald');
      return true;
    },
    [pushActivity, pushToast, state.skills, state.walletBalance]
  );

  return (
    <PSLContext.Provider
      value={{
        ...state,
        activeModule,
        setActiveModule,
        setLanguage,
        activityFeed,
        toasts,
        pushToast,
        dismissToast,
        walletModalOpen,
        setWalletModalOpen,
        searchModalOpen,
        setSearchModalOpen,
        adminAuthenticated,
        loginAdmin,
        logoutAdmin,
        sendPi,
        receivePi,
        addScamReport,
        updateScamReportStatus,
        verifyPioneer,
        vouchPioneer,
        addNeed,
        offerHelpOnNeed,
        payNeed,
        deleteNeed,
        recordShopSale,
        restockProduct,
        settleShopCredit,
        stakeProject,
        voteSupervision,
        toggleMeshOnline,
        sendMeshTransaction,
        syncMeshQueue,
        bookSkill,
        selectedPioneerId,
        setSelectedPioneerId,
      }}
    >
      {children}
    </PSLContext.Provider>
  );
}

export function usePSL() {
  const ctx = useContext(PSLContext);
  if (!ctx) {
    throw new Error('usePSL must be used inside PSLProvider');
  }
  return ctx;
}
