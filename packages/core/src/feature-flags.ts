/**
 * Minimal feature-flag interface. Fase 0 ships a static/env-driven
 * implementation; swap for Flagsmith/LaunchDarkly later without touching
 * call sites (per prompt: "Feature flags desde el principio").
 */
export interface FeatureFlags {
  isEnabled(flag: string, tenantId?: string): boolean;
}

class StaticFeatureFlags implements FeatureFlags {
  private enabled: Set<string>;

  constructor() {
    const raw = process.env.FEATURE_FLAGS_ENABLED ?? '';
    this.enabled = new Set(raw.split(',').map((f) => f.trim()).filter(Boolean));
  }

  isEnabled(flag: string): boolean {
    return this.enabled.has(flag);
  }
}

export const featureFlags: FeatureFlags = new StaticFeatureFlags();
