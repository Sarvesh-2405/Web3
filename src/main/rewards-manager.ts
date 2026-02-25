import Store from 'electron-store';
import { Wallet } from 'ethers';
import { RewardsState, RewardEvent, WalletInfo } from '../types';

interface StoreSchema {
    rewards: RewardsState;
    walletPrivateKey: string;
}

export class RewardsManager {
    private store: Store<StoreSchema>;
    private wallet: Wallet;

    constructor() {
        this.store = new Store<StoreSchema>({
            defaults: {
                rewards: {
                    totalPoints: 0,
                    history: [],
                    lastUpdated: Date.now()
                },
                walletPrivateKey: ''
            }
        });

        // Initialize or load wallet
        this.wallet = this.initializeWallet();
    }

    private initializeWallet(): Wallet {
        let privateKey = this.store.get('walletPrivateKey');

        if (!privateKey) {
            // Generate new wallet
            const newWallet = Wallet.createRandom();
            privateKey = newWallet.privateKey;
            this.store.set('walletPrivateKey', privateKey);
            return newWallet;
        }

        return new Wallet(privateKey);
    }

    public getRewards(): RewardsState {
        return this.store.get('rewards');
    }

    public incrementPoints(points: number, source: string): RewardsState {
        const currentRewards = this.store.get('rewards');

        const newEvent: RewardEvent = {
            timestamp: Date.now(),
            points,
            source: source as 'ad-view' | 'browsing' | 'bonus',
            description: this.getEventDescription(source, points)
        };

        const updatedRewards: RewardsState = {
            totalPoints: currentRewards.totalPoints + points,
            history: [newEvent, ...currentRewards.history].slice(0, 100), // Keep last 100 events
            lastUpdated: Date.now()
        };

        this.store.set('rewards', updatedRewards);
        return updatedRewards;
    }

    private getEventDescription(source: string, points: number): string {
        switch (source) {
            case 'ad-view':
                return `Viewed Zenith-Safe ad (+${points} points)`;
            case 'browsing':
                return `Privacy-protected browsing (+${points} points)`;
            case 'bonus':
                return `Daily bonus (+${points} points)`;
            default:
                return `Earned ${points} points`;
        }
    }

    public getHistory(): RewardEvent[] {
        return this.store.get('rewards').history;
    }

    public getWalletInfo(): WalletInfo {
        const rewards = this.store.get('rewards');

        return {
            address: this.wallet.address,
            balance: `${rewards.totalPoints} ZEN`,
            network: 'Ethereum Mainnet (Simulated)'
        };
    }

    public resetRewards() {
        this.store.set('rewards', {
            totalPoints: 0,
            history: [],
            lastUpdated: Date.now()
        });
    }
}
