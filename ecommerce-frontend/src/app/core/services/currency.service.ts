import { inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

const FALLBACK_USD_VND = 25000;
const CACHE_KEY = 'usd_vnd_rate';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const RATE_URL = 'https://open.er-api.com/v6/latest/USD';

interface CachedRate { rate: number; ts: number; }

@Injectable({ providedIn: 'root' })
export class CurrencyService {
  private http = inject(HttpClient);
  /** Current USD -> VND rate. Starts from cache/fallback, refreshed from the API. */
  readonly usdToVnd = signal<number>(FALLBACK_USD_VND);

  init(): void {
    const cached = this.readCache();
    if (cached) {
      this.usdToVnd.set(cached.rate);
      if (Date.now() - cached.ts < CACHE_TTL_MS) return;
    }
    this.fetchRate();
  }

  private fetchRate(): void {
    this.http.get<{ rates?: Record<string, number> }>(RATE_URL).subscribe({
      next: res => {
        const rate = res?.rates?.['VND'];
        if (rate && rate > 0) {
          this.usdToVnd.set(rate);
          this.writeCache({ rate, ts: Date.now() });
        }
      },
      error: () => { /* keep cached/fallback rate */ }
    });
  }

  private readCache(): CachedRate | null {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as CachedRate;
      return parsed?.rate > 0 ? parsed : null;
    } catch {
      return null;
    }
  }

  private writeCache(value: CachedRate): void {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(value));
    } catch { /* ignore quota/serialization errors */ }
  }
}
