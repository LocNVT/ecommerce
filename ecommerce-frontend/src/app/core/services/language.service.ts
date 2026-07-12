import { inject, Injectable, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

export type Lang = 'en' | 'vi';

const STORAGE_KEY = 'lang';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private transloco = inject(TranslocoService);
  readonly current = signal<Lang>('vi');

  init(): void {
    const stored = localStorage.getItem(STORAGE_KEY) as Lang | null;
    const lang: Lang = stored === 'en' || stored === 'vi' ? stored : 'vi';
    this.set(lang);
  }

  set(lang: Lang): void {
    this.transloco.setActiveLang(lang);
    localStorage.setItem(STORAGE_KEY, lang);
    document.documentElement.lang = lang;
    this.current.set(lang);
  }

  toggle(): void {
    this.set(this.current() === 'vi' ? 'en' : 'vi');
  }
}
