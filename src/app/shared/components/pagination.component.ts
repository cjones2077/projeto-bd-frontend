import { Component, computed, input, output } from '@angular/core';
import { PaginationMeta } from '../models/api.model';

@Component({
  selector: 'app-pagination',
  standalone: true,
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.css',
})
export class PaginationComponent {
  readonly meta = input.required<PaginationMeta>();
  readonly pageChange = output<number>();

  readonly totalPages = computed(() => {
    const { total, limit } = this.meta();
    return Math.max(1, Math.ceil(total / Math.max(1, limit)));
  });
}
