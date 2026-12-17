// ==UserScript==
// @name         DailyIndieGame - Steam ownership check
// @namespace    https://dailyindiegame.com/
// @version      1.0.4
// @icon         https://raw.githubusercontent.com/DutchProcrastinator/dailyindiegame-steam-ownership-check/main/icon.png
// @description  Marks every Steam store link on DailyIndieGame with a green check (owned) or red cross (not owned)
// @license      GPL-3.0-or-later
// @updateURL    https://raw.githubusercontent.com/DutchProcrastinator/dailyindiegame-steam-ownership-check/main/dailyindiegame-steam-ownership-check.user.js
// @downloadURL  https://raw.githubusercontent.com/DutchProcrastinator/dailyindiegame-steam-ownership-check/main/dailyindiegame-steam-ownership-check.user.js
// @match        *://dailyindiegame.com/*
// @match        *://www.dailyindiegame.com/*
// @grant        GM_xmlhttpRequest
// @grant        GM_getValue
// @grant        GM_setValue
// @connect      store.steampowered.com
// @run-at       document-idle
// ==/UserScript==

(function () {
    'use strict';

    const USERDATA_URL = 'https://store.steampowered.com/dynamicstore/userdata/';
    const CACHE_KEY = 'steamOwnedCache';
    const CACHE_MAX_AGE_MS = 10 * 60 * 1000; // refresh at most every 10 minutes

    // Fetch the list of owned app IDs from Steam (uses your browser's Steam login cookies)
    function fetchOwnedApps() {
        return new Promise((resolve, reject) => {
            GM_xmlhttpRequest({
                method: 'GET',
                url: USERDATA_URL + '?t=' + Date.now(),
                headers: { Accept: 'application/json' },
                onload: (res) => {
                    try {
                        const data = JSON.parse(res.responseText);
                        const owned = Array.isArray(data.rgOwnedApps) ? data.rgOwnedApps : [];
                        resolve(owned);
                    } catch (e) {
                        reject(e);
                    }
                },
                onerror: reject,
                ontimeout: reject,
            });
        });
    }

    async function getOwnedSet() {
        try {
            const cached = JSON.parse(GM_getValue(CACHE_KEY, 'null'));
            if (cached && Date.now() - cached.time < CACHE_MAX_AGE_MS && cached.apps.length > 0) {
                return new Set(cached.apps);
            }
        } catch (e) { /* ignore bad cache */ }

        const apps = await fetchOwnedApps();
        if (apps.length > 0) {
            GM_setValue(CACHE_KEY, JSON.stringify({ time: Date.now(), apps }));
        }
        return new Set(apps);
    }

    function makeBadge(state) {
        const span = document.createElement('span');
        span.className = 'dig-steam-badge';
        span.style.cssText =
            'display:inline-block;margin-left:8px;font-weight:bold;font-size:18px;line-height:1;vertical-align:middle;cursor:help;';
        if (state === 'owned') {
            span.textContent = '\u2714'; // check
            span.style.color = '#2ecc40';
            span.title = 'In your Steam library';
        } else if (state === 'missing') {
            span.textContent = '\u2716'; // cross
            span.style.color = '#ff4136';
            span.title = 'Not in your Steam library';
        } else {
            span.textContent = '?';
            span.style.color = '#aaaaaa';
            span.title = 'Could not read your Steam library. Log in to store.steampowered.com in this browser and reload.';
        }
        return span;
    }

    function markLinks(owned, loggedIn) {
        const links = document.querySelectorAll('a[href*="store.steampowered.com/app/"]');
        links.forEach((a) => {
            if (a.dataset.digChecked) return;
            const m = a.href.match(/\/app\/(\d+)/);
            if (!m) return;
            a.dataset.digChecked = '1';

            const appid = parseInt(m[1], 10);
            const state = !loggedIn ? 'unknown' : owned.has(appid) ? 'owned' : 'missing';
            a.insertAdjacentElement('afterend', makeBadge(state));
        });
    }

    async function main() {
        let owned = new Set();
        let loggedIn = false;
        try {
            owned = await getOwnedSet();
            // Steam returns an empty list when you are not logged in
            loggedIn = owned.size > 0;
        } catch (e) {
            console.error('[DIG Steam check] failed to fetch Steam library', e);
        }

        markLinks(owned, loggedIn);

        // Catch links added later by the page
        new MutationObserver(() => markLinks(owned, loggedIn)).observe(document.body, {
            childList: true,
            subtree: true,
        });
    }

    main();
})();