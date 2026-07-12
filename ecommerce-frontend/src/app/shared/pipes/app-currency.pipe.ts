import { inject, Pipe, PipeTransform } from '@angular/core';
import { LanguageService } from '../../core/services/language.service';
import { CurrencyService } from '../../core/services/currency.service';

/**
 * Formats a USD amount (as stored in the DB) for the active language:
 *   en -> USD ($1,199.99), vi -> VND (converted via live rate, "29.999.750 ₫").
 * Impure so it re-renders on language switch and when the exchange rate arrives.
 */
@Pipe({ name: 'appCurrency', standalone: true, pure: false })
export class AppCurrencyPipe implements PipeTransform {
  private lang = inject(LanguageService);
  private currency = inject(CurrencyService);

  transform(usdAmount: number | null | undefined): string {
    if (usdAmount == null) return '';
    if (this.lang.current() === 'vi') {
      const vnd = usdAmount * this.currency.usdToVnd();
      return new Intl.NumberFormat('vi-VN', {
        style: 'currency', currency: 'VND', maximumFractionDigits: 0
      }).format(vnd);
    }
    return new Intl.NumberFormat('en-US', {
      style: 'currency', currency: 'USD'
    }).format(usdAmount);
  }
}
