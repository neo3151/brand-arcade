import { describe, it, expect } from 'vitest';
import { autoWatcher } from './autoWatcher';

describe('AISPN Autonomous Drop Watcher Daemon', () => {
  it('initializes with default worker configuration and feed sources', () => {
    const config = autoWatcher.getConfig();
    expect(config).toBeDefined();
    expect(config.pollIntervalMinutes).toBeGreaterThan(0);
    expect(config.monitoredSources.lmsysArena).toBe(true);
    expect(config.monitoredSources.huggingFaceTrending).toBe(true);
  });

  it('provides status for all monitored benchmark feeds', () => {
    const feeds = autoWatcher.getMonitoredFeeds();
    expect(feeds.length).toBe(5);

    const lmsysFeed = feeds.find((f) => f.sourceName.includes('LMSYS'));
    expect(lmsysFeed).toBeDefined();
    expect(lmsysFeed?.status).toBe('HEALTHY');

    const hfFeed = feeds.find((f) => f.sourceName.includes('Hugging Face'));
    expect(hfFeed).toBeDefined();
  });

  it('runs on-demand scan, detects drops, and generates Boomer sports commentary', async () => {
    const prevCount = autoWatcher.getDetectedEvents().length;
    const result = await autoWatcher.runScanNow();

    expect(result.newEventsCount).toBeGreaterThanOrEqual(1);
    expect(autoWatcher.getDetectedEvents().length).toBeGreaterThan(prevCount);

    const latest = autoWatcher.getDetectedEvents()[0];
    expect(latest.headline).toBeTruthy();
    expect(latest.boomerReaction).toBeTruthy();
    expect(latest.statCallout).toBeTruthy();
  });

  it('updates worker poll interval and settings dynamically', () => {
    const updated = autoWatcher.updateConfig({
      pollIntervalMinutes: 15,
      autoPublishThreshold: 'QUEUE_FOR_REVIEW',
    });

    expect(updated.pollIntervalMinutes).toBe(15);
    expect(updated.autoPublishThreshold).toBe('QUEUE_FOR_REVIEW');
  });
});
