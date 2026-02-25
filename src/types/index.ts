// Type definitions for Zenith Browser

export interface RewardsState {
    totalPoints: number;
    history: RewardEvent[];
    lastUpdated: number;
}

export interface RewardEvent {
    timestamp: number;
    points: number;
    source: 'ad-view' | 'browsing' | 'bonus';
    description: string;
}

export interface PrivacyStats {
    totalBlocked: number;
    adsBlocked: number;
    trackersBlocked: number;
    sessionStartTime: number;
    isEnabled: boolean;
}

export interface TabState {
    id: string;
    url: string;
    title: string;
    favicon?: string;
    isActive: boolean;
    canGoBack: boolean;
    canGoForward: boolean;
}

export interface WalletInfo {
    address: string;
    balance: string;
    network: string;
}

export interface ZenithAdConfig {
    id: string;
    title: string;
    description: string;
    pointsReward: number;
    viewed: boolean;
}

// IPC Channel definitions
export const IPC_CHANNELS = {
    // Privacy
    PRIVACY_TOGGLE: 'privacy:toggle',
    PRIVACY_STATS: 'privacy:stats',

    // Rewards
    REWARDS_GET: 'rewards:get',
    REWARDS_INCREMENT: 'rewards:increment',
    REWARDS_HISTORY: 'rewards:history',

    // Navigation
    NAV_BACK: 'nav:back',
    NAV_FORWARD: 'nav:forward',
    NAV_RELOAD: 'nav:reload',
    NAV_GO: 'nav:go',

    // Tabs
    TAB_CREATE: 'tab:create',
    TAB_CLOSE: 'tab:close',
    TAB_SWITCH: 'tab:switch',
    TAB_UPDATE: 'tab:update',

    // Wallet
    WALLET_GET: 'wallet:get',
    WALLET_TRANSFER: 'wallet:transfer'
} as const;
