// Main renderer process script

let currentUrl = 'https://www.google.com';
let privacyEnabled = true;
let rewardsSidebarOpen = false;

// DOM Elements
const urlInput = document.getElementById('url-input') as HTMLInputElement;
const backBtn = document.getElementById('back-btn') as HTMLButtonElement;
const forwardBtn = document.getElementById('forward-btn') as HTMLButtonElement;
const reloadBtn = document.getElementById('reload-btn') as HTMLButtonElement;
const homeBtn = document.getElementById('home-btn') as HTMLButtonElement;
const privacyShield = document.getElementById('privacy-shield') as HTMLButtonElement;
const blockedCount = document.getElementById('blocked-count') as HTMLSpanElement;
const rewardsBtn = document.getElementById('rewards-btn') as HTMLButtonElement;
const rewardsSidebar = document.getElementById('rewards-sidebar') as HTMLDivElement;
const closeSidebar = document.getElementById('close-sidebar') as HTMLButtonElement;
const webview = document.getElementById('webview') as any;
const zenithAdContainer = document.getElementById('zenith-ad-container') as HTMLDivElement;

// Window controls
const minimizeBtn = document.getElementById('minimize-btn');
const maximizeBtn = document.getElementById('maximize-btn');
const closeBtn = document.getElementById('close-btn');

// Initialize
async function init() {
    setupEventListeners();
    await updatePrivacyStats();
    await updateRewardsDisplay();

    // Update stats every 2 seconds
    setInterval(updatePrivacyStats, 2000);
}

function setupEventListeners() {
    // Navigation
    backBtn.addEventListener('click', () => {
        if (webview.canGoBack()) {
            webview.goBack();
        }
    });

    forwardBtn.addEventListener('click', () => {
        if (webview.canGoForward()) {
            webview.goForward();
        }
    });

    reloadBtn.addEventListener('click', () => {
        webview.reload();
    });

    homeBtn.addEventListener('click', () => {
        navigateTo('https://www.google.com');
    });

    // URL input
    urlInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const url = urlInput.value;
            navigateTo(url);
        }
    });

    // Privacy shield
    privacyShield.addEventListener('click', async () => {
        const stats = await window.zenithAPI.privacy.toggle();
        privacyEnabled = stats.isEnabled;
        updatePrivacyShieldUI();
    });

    // Rewards button
    rewardsBtn.addEventListener('click', () => {
        toggleRewardsSidebar();
    });

    closeSidebar.addEventListener('click', () => {
        toggleRewardsSidebar();
    });

    // Webview events
    webview.addEventListener('did-start-loading', () => {
        reloadBtn.classList.add('loading');
    });

    webview.addEventListener('did-stop-loading', () => {
        reloadBtn.classList.remove('loading');
        currentUrl = webview.getURL();
        urlInput.value = currentUrl;
    });

    webview.addEventListener('page-title-updated', (e: any) => {
        document.title = `${e.title} - Zenith`;
    });

    // Window controls
    minimizeBtn?.addEventListener('click', () => {
        // Will be handled by main process
    });

    maximizeBtn?.addEventListener('click', () => {
        // Will be handled by main process
    });

    closeBtn?.addEventListener('click', () => {
        window.close();
    });

    // Listen for Zenith-Safe ads
    window.zenithAPI.on('zenith-ad:show', (adConfig: any) => {
        showZenithAd(adConfig);
    });
}

function navigateTo(input: string) {
    let url = input;

    // Add protocol if missing
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        // Check if it looks like a URL
        if (url.includes('.') && !url.includes(' ')) {
            url = 'https://' + url;
        } else {
            // Treat as search query
            url = `https://www.google.com/search?q=${encodeURIComponent(url)}`;
        }
    }

    webview.src = url;
    currentUrl = url;
    urlInput.value = url;
}

async function updatePrivacyStats() {
    try {
        const stats = await window.zenithAPI.privacy.getStats();
        blockedCount.textContent = stats.totalBlocked.toString();

        // Update sidebar stats if open
        if (rewardsSidebarOpen) {
            const adsBlockedEl = document.getElementById('ads-blocked');
            const trackersBlockedEl = document.getElementById('trackers-blocked');
            if (adsBlockedEl) adsBlockedEl.textContent = stats.adsBlocked.toString();
            if (trackersBlockedEl) trackersBlockedEl.textContent = stats.trackersBlocked.toString();
        }
    } catch (error) {
        console.error('Failed to update privacy stats:', error);
    }
}

function updatePrivacyShieldUI() {
    if (privacyEnabled) {
        privacyShield.classList.remove('disabled');
        privacyShield.title = 'Privacy Shield: ON';
    } else {
        privacyShield.classList.add('disabled');
        privacyShield.title = 'Privacy Shield: OFF';
    }
}

function toggleRewardsSidebar() {
    rewardsSidebarOpen = !rewardsSidebarOpen;

    if (rewardsSidebarOpen) {
        rewardsSidebar.classList.add('open');
        updateRewardsDisplay();
    } else {
        rewardsSidebar.classList.remove('open');
    }
}

async function updateRewardsDisplay() {
    try {
        const rewards = await window.zenithAPI.rewards.get();
        const wallet = await window.zenithAPI.wallet.get();

        // Update points
        const totalPointsEl = document.getElementById('total-points');
        if (totalPointsEl) {
            totalPointsEl.textContent = rewards.totalPoints.toString();
        }

        // Update history
        const historyList = document.getElementById('history-list');
        if (historyList && rewards.history.length > 0) {
            historyList.innerHTML = rewards.history.slice(0, 5).map((event: any) => `
        <div class="history-item">
          <div class="history-description">${event.description}</div>
          <div class="history-points">+${event.points}</div>
        </div>
      `).join('');
        } else if (historyList) {
            historyList.innerHTML = '<div style="text-align: center; color: var(--text-secondary); font-size: 13px;">No activity yet</div>';
        }

        // Update wallet
        const walletAddressEl = document.getElementById('wallet-address');
        if (walletAddressEl) {
            walletAddressEl.textContent = wallet.address;
        }

        // Update stats
        await updatePrivacyStats();
    } catch (error) {
        console.error('Failed to update rewards display:', error);
    }
}

function showZenithAd(config: any) {
    const adElement = document.createElement('div');
    adElement.className = 'zenith-ad';
    adElement.innerHTML = `
    <div class="zenith-ad-header">
      <span class="zenith-ad-badge">ZENITH-SAFE AD</span>
      <button class="zenith-ad-close">×</button>
    </div>
    <div class="zenith-ad-title">${config.title}</div>
    <div class="zenith-ad-description">${config.description}</div>
    <button class="zenith-ad-action">View to Earn ${config.pointsReward} Points</button>
    <div class="zenith-ad-reward">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
        <circle cx="12" cy="12" r="10"/>
      </svg>
      Earn ${config.pointsReward} ZEN tokens
    </div>
  `;

    zenithAdContainer.appendChild(adElement);

    // Close button
    const closeBtn = adElement.querySelector('.zenith-ad-close');
    closeBtn?.addEventListener('click', () => {
        adElement.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => adElement.remove(), 300);
    });

    // View button
    const actionBtn = adElement.querySelector('.zenith-ad-action');
    actionBtn?.addEventListener('click', async () => {
        // Increment rewards
        await window.zenithAPI.rewards.increment(config.pointsReward, 'ad-view');

        // Show success feedback
        actionBtn.textContent = '✓ Points Earned!';
        actionBtn.setAttribute('disabled', 'true');

        // Update rewards display
        await updateRewardsDisplay();

        // Remove ad after 2 seconds
        setTimeout(() => {
            adElement.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => adElement.remove(), 300);
        }, 2000);
    });

    // Auto-remove after 15 seconds if not interacted with
    setTimeout(() => {
        if (adElement.parentElement) {
            adElement.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => adElement.remove(), 300);
        }
    }, 15000);
}

// Add slideOut animation
const style = document.createElement('style');
style.textContent = `
  @keyframes slideOut {
    from {
      transform: translateY(0);
      opacity: 1;
    }
    to {
      transform: translateY(100px);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);

// Initialize when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// View wallet details
const viewWalletBtn = document.getElementById('view-wallet-btn');
viewWalletBtn?.addEventListener('click', async () => {
    const result = await window.zenithAPI.wallet.transfer();
    alert(result.message);
});
