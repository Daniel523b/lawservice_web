#!/usr/bin/env node
/**
 * Runs Lighthouse (mobile + desktop) against the local production preview and
 * writes a summary to reports/lighthouse-summary.json (+ HTML reports).
 *
 * Prerequisites: `npm run build`, then `npm run preview` (serves out/ on :4173) in
 * another terminal. Uses Playwright's Chromium unless CHROME_PATH is set.
 *
 * Note: GTM is blocked during the run (--block-gtm, default) so scores reflect
 * the site itself; pass --with-gtm to include it.
 */
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';

const BASE = process.env.LH_BASE || 'http://localhost:4173';
const URLS = ['/', '/en/', '/services/', '/en/services/corporate-business-law/', '/attestation-services/', '/en/contact/'];
const OUT = path.resolve(import.meta.dirname, '..', 'reports', 'lighthouse');
const withGtm = process.argv.includes('--with-gtm');
fs.mkdirSync(OUT, { recursive: true });

const chrome = await chromeLauncher.launch({
  chromePath: process.env.CHROME_PATH || chromium.executablePath(),
  chromeFlags: ['--headless=new', '--no-sandbox'],
});

const summary = { date: new Date().toISOString(), base: BASE, gtmBlocked: !withGtm, results: [] };
try {
  for (const formFactor of ['mobile', 'desktop']) {
    for (const url of URLS) {
      const flags = {
        port: chrome.port,
        output: 'html',
        logLevel: 'error',
        onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo'],
        blockedUrlPatterns: withGtm ? [] : ['*googletagmanager.com*', '*google-analytics.com*'],
      };
      const config = formFactor === 'desktop' ? desktopConfig : undefined;
      const result = await lighthouse(BASE + url, flags, config);
      const lhr = result.lhr;
      const score = (k) => Math.round((lhr.categories[k]?.score ?? 0) * 100);
      const row = {
        formFactor,
        url,
        performance: score('performance'),
        accessibility: score('accessibility'),
        bestPractices: score('best-practices'),
        seo: score('seo'),
        lcp: lhr.audits['largest-contentful-paint'].displayValue,
        cls: lhr.audits['cumulative-layout-shift'].displayValue,
        tbt: lhr.audits['total-blocking-time'].displayValue,
        fcp: lhr.audits['first-contentful-paint'].displayValue,
        transferKiB: Math.round((lhr.audits['total-byte-weight'].numericValue ?? 0) / 1024),
      };
      summary.results.push(row);
      const name = `${formFactor}${url.replace(/\//g, '_') || '_'}.html`;
      fs.writeFileSync(path.join(OUT, name), result.report);
      console.log(JSON.stringify(row));
    }
  }
} finally {
  await chrome.kill();
}
fs.writeFileSync(path.join(OUT, '..', 'lighthouse-summary.json'), JSON.stringify(summary, null, 2) + '\n');
