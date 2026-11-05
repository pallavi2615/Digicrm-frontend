import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

export interface TenantFeature {
  key: string;
  label: string;
  route: string;
  icon: string | null;
  order: number;
}

export interface TenantModule {
  key: string;
  name: string;
  icon: string | null;
  features: TenantFeature[];
}

// Simple in-memory cache taaki har component me dobara fetch na ho
let cachedModules: TenantModule[] | null = null;
let cachedAt = 0;
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

export function useMyFeatures() {
  const [modules, setModules] = useState<TenantModule[]>(cachedModules ?? []);
  const [isLoading, setIsLoading] = useState(!cachedModules);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    let cancelled = false;

    // Agar cache fresh hai to fetch skip karo
    const now = Date.now();
    if (cachedModules && now - cachedAt < CACHE_TTL) {
      setModules(cachedModules);
      setIsLoading(false);
      return;
    }

    const load = async () => {
      setIsLoading(true);
      try {
        const res = await apiFetch<{ modules: TenantModule[] }>(
          "/api/v1/tenants/my-modules"
        );
        if (cancelled) return;
        cachedModules = res.modules ?? [];
        cachedAt = Date.now();
        setModules(cachedModules);
        setError(null);
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e : new Error(String(e)));
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const featureKeys = new Set<string>(
    modules.flatMap((m) => m.features.map((f) => f.key))
  );

  return {
    modules,
    featureKeys,
    isLoading,
    error,
    hasFeature: (key: string) => featureKeys.has(key),
  };
}