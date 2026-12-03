import { Component, inject } from '@angular/core';
import { ErrorBannerService } from '../../core/services/error-banner.service';

@Component({
  selector: 'app-error-banner',
  standalone: true,
  templateUrl: './error-banner.component.html',
  styleUrl: './error-banner.component.css',
})
export class ErrorBannerComponent {
  readonly errorBanner = inject(ErrorBannerService);
}
