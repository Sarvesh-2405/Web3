import { Session, BrowserWindow } from 'electron';
import { readFileSync } from 'fs';
import { join } from 'path';
import { PrivacyStats } from '../types';

export class PrivacyEngine {
    private session: Session;
    private mainWindow: BrowserWindow | null;
    private isEnabled: boolean = true;
    private stats: PrivacyStats;
    private filterRules: string[] = [];
    private adDomains: Set<string> = new Set();
    private trackerDomains: Set<string> = new Set();

    constructor(session: Session, mainWindow: BrowserWindow | null = null) {
        this.session = session;
        this.mainWindow = mainWindow;
        this.stats = {
            totalBlocked: 0,
            adsBlocked: 0,
            trackersBlocked: 0,
            sessionStartTime: Date.now(),
            isEnabled: true
        };

        this.loadFilterRules();
        this.setupRequestInterceptor();
    }

    public setMainWindow(mainWindow: BrowserWindow) {
        this.mainWindow = mainWindow;
    }

    private loadFilterRules() {
        // Common ad and tracker domains (subset of EasyList)
        const commonAdDomains = [
            'doubleclick.net',
            'googlesyndication.com',
            'googleadservices.com',
            'adservice.google.com',
            'facebook.com/tr',
            'connect.facebook.net',
            'ads.twitter.com',
            'analytics.twitter.com',
            'static.ads-twitter.com',
            'amazon-adsystem.com',
            'advertising.com',
            'adnxs.com',
            'adsrvr.org',
            'criteo.com',
            'outbrain.com',
            'taboola.com',
            'pubmatic.com',
            'rubiconproject.com',
            'openx.net',
            'casalemedia.com'
        ];

        const commonTrackerDomains = [
            'google-analytics.com',
            'googletagmanager.com',
            'hotjar.com',
            'mouseflow.com',
            'clarity.ms',
            'fullstory.com',
            'segment.com',
            'mixpanel.com',
            'amplitude.com',
            'heap.io',
            'quantserve.com',
            'scorecardresearch.com',
            'chartbeat.com',
            'newrelic.com'
        ];

        commonAdDomains.forEach(domain => this.adDomains.add(domain));
        commonTrackerDomains.forEach(domain => this.trackerDomains.add(domain));
    }

    private setupRequestInterceptor() {
        this.session.webRequest.onBeforeRequest((details, callback) => {
            if (!this.isEnabled) {
                callback({ cancel: false });
                return;
            }

            const url = new URL(details.url);
            const hostname = url.hostname;

            // Check if the request matches ad or tracker domains
            let shouldBlock = false;
            let isAd = false;
            let isTracker = false;

            for (const domain of this.adDomains) {
                if (hostname.includes(domain)) {
                    shouldBlock = true;
                    isAd = true;
                    break;
                }
            }

            if (!shouldBlock) {
                for (const domain of this.trackerDomains) {
                    if (hostname.includes(domain)) {
                        shouldBlock = true;
                        isTracker = true;
                        break;
                    }
                }
            }

            if (shouldBlock) {
                this.stats.totalBlocked++;
                if (isAd) {
                    this.stats.adsBlocked++;

                    // Occasionally inject Zenith-Safe ad (10% chance)
                    if (Math.random() < 0.1 && this.mainWindow) {
                        setTimeout(() => {
                            this.mainWindow?.webContents.send('zenith-ad:show', {
                                id: `ad-${Date.now()}`,
                                title: 'Privacy-Friendly Ad',
                                description: 'View this Zenith-Safe ad to earn points',
                                pointsReward: 5
                            });
                        }, 500);
                    }
                }
                if (isTracker) {
                    this.stats.trackersBlocked++;
                }

                callback({ cancel: true });
            } else {
                callback({ cancel: false });
            }
        });
    }

    public toggle(): PrivacyStats {
        this.isEnabled = !this.isEnabled;
        this.stats.isEnabled = this.isEnabled;
        return this.stats;
    }

    public getStats(): PrivacyStats {
        return { ...this.stats };
    }

    public resetStats() {
        this.stats = {
            totalBlocked: 0,
            adsBlocked: 0,
            trackersBlocked: 0,
            sessionStartTime: Date.now(),
            isEnabled: this.isEnabled
        };
    }
}
