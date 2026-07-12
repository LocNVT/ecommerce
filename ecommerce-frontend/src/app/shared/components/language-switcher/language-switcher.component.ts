import { Component, inject } from '@angular/core';
import { LanguageService } from '../../../core/services/language.service';

@Component({
  selector: 'app-language-switcher',
  standalone: true,
  template: `
    <div class="lang-switcher" role="group" aria-label="Language">
      <button type="button" [class.active]="lang.current() === 'en'" (click)="lang.set('en')">EN</button>
      <span class="sep">|</span>
      <button type="button" [class.active]="lang.current() === 'vi'" (click)="lang.set('vi')">VI</button>
    </div>
  `,
  styles: [`
    .lang-switcher { display: flex; align-items: center; gap: 4px; margin: 0 4px; }
    .lang-switcher button { background: none; border: none; cursor: pointer; font: inherit; font-size: .85rem; font-weight: 600; color: var(--text-muted); padding: 4px 6px; border-radius: var(--radius-sm); }
    .lang-switcher button:hover { color: var(--text); }
    .lang-switcher button.active { color: var(--accent); }
    .lang-switcher .sep { color: var(--border); }
  `]
})
export class LanguageSwitcherComponent {
  lang = inject(LanguageService);
}
