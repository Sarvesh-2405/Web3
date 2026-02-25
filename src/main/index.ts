import { app, BrowserWindow, ipcMain, session } from 'electron';
import { join } from 'path';
import { PrivacyEngine } from './privacy-engine';
import { RewardsManager } from './rewards-manager';
import { IPC_CHANNELS } from '../types';

let mainWindow: BrowserWindow | null = null;
let privacyEngine: PrivacyEngine;
let rewardsManager: RewardsManager;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,
        minWidth: 800,
        minHeight: 600,
        frame: false,
        titleBarStyle: 'hidden',
        webPreferences: {
            preload: join(__dirname, '../preload/index.js'),
            nodeIntegration: false,
            contextIsolation: true,
            webviewTag: true
        }
    });

    // Configure webview partition session
    const webviewSession = session.fromPartition('persist:zenith');

    // Set up permission handler for webview
    webviewSession.setPermissionRequestHandler((webContents, permission, callback) => {
        // Allow media permissions for sites like YouTube
        const allowedPermissions = ['media', 'mediaKeySystem', 'geolocation', 'notifications', 'fullscreen'];
        callback(allowedPermissions.includes(permission));
    });

    // Load the renderer
    if (process.env.NODE_ENV === 'development') {
        mainWindow.loadURL('http://localhost:5174');
        mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
    }

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

function setupIPC() {
    // Privacy IPC handlers
    ipcMain.handle(IPC_CHANNELS.PRIVACY_TOGGLE, async () => {
        return privacyEngine.toggle();
    });

    ipcMain.handle(IPC_CHANNELS.PRIVACY_STATS, async () => {
        return privacyEngine.getStats();
    });

    // Rewards IPC handlers
    ipcMain.handle(IPC_CHANNELS.REWARDS_GET, async () => {
        return rewardsManager.getRewards();
    });

    ipcMain.handle(IPC_CHANNELS.REWARDS_INCREMENT, async (_, points: number, source: string) => {
        return rewardsManager.incrementPoints(points, source);
    });

    ipcMain.handle(IPC_CHANNELS.REWARDS_HISTORY, async () => {
        return rewardsManager.getHistory();
    });

    // Wallet IPC handlers
    ipcMain.handle(IPC_CHANNELS.WALLET_GET, async () => {
        return rewardsManager.getWalletInfo();
    });

    ipcMain.handle(IPC_CHANNELS.WALLET_TRANSFER, async () => {
        // Simulated transfer
        return {
            success: true,
            message: 'This is a simulation. In production, rewards would be transferred to your wallet.'
        };
    });
}

app.whenReady().then(() => {
    createWindow();

    // Initialize privacy engine and rewards manager after window is created
    if (mainWindow) {
        // Initialize privacy engine with the webview session instead of default session
        const webviewSession = session.fromPartition('persist:zenith');
        privacyEngine = new PrivacyEngine(webviewSession, mainWindow);
        rewardsManager = new RewardsManager();
    }

    setupIPC();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
