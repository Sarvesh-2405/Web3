import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '../types';

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('zenithAPI', {
    // Privacy API
    privacy: {
        toggle: () => ipcRenderer.invoke(IPC_CHANNELS.PRIVACY_TOGGLE),
        getStats: () => ipcRenderer.invoke(IPC_CHANNELS.PRIVACY_STATS)
    },

    // Rewards API
    rewards: {
        get: () => ipcRenderer.invoke(IPC_CHANNELS.REWARDS_GET),
        increment: (points: number, source: string) =>
            ipcRenderer.invoke(IPC_CHANNELS.REWARDS_INCREMENT, points, source),
        getHistory: () => ipcRenderer.invoke(IPC_CHANNELS.REWARDS_HISTORY)
    },

    // Wallet API
    wallet: {
        get: () => ipcRenderer.invoke(IPC_CHANNELS.WALLET_GET),
        transfer: () => ipcRenderer.invoke(IPC_CHANNELS.WALLET_TRANSFER)
    },

    // Event listeners
    on: (channel: string, callback: (...args: any[]) => void) => {
        ipcRenderer.on(channel, (_, ...args) => callback(...args));
    },

    removeListener: (channel: string, callback: (...args: any[]) => void) => {
        ipcRenderer.removeListener(channel, callback);
    }
});

// Type declaration for TypeScript
declare global {
    interface Window {
        zenithAPI: {
            privacy: {
                toggle: () => Promise<any>;
                getStats: () => Promise<any>;
            };
            rewards: {
                get: () => Promise<any>;
                increment: (points: number, source: string) => Promise<any>;
                getHistory: () => Promise<any>;
            };
            wallet: {
                get: () => Promise<any>;
                transfer: () => Promise<any>;
            };
            on: (channel: string, callback: (...args: any[]) => void) => void;
            removeListener: (channel: string, callback: (...args: any[]) => void) => void;
        };
    }
}
