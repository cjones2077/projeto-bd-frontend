import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ErrorBannerService } from '../../core/services/error-banner.service';
import { normalizeNullableText } from '../../core/services/http-params';
import { RepertoireService } from '../../core/services/repertoire.service';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { EntityStatus, PaginationMeta } from '../../shared/models/api.model';
import { RepertoireSummary } from '../../shared/models/repertoire.model';

@Component({
  selector: 'app-repertoires-list',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, PaginationComponent],
  templateUrl: './repertoires-list.component.html',
})
export class RepertoiresListComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly repertoireService = inject(RepertoireService);
  private readonly errorBanner = inject(ErrorBannerService);

  readonly repertoires = signal<RepertoireSummary[]>([]);
  readonly meta = signal<PaginationMeta>({ page: 1, limit: 10, total: 0 });
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly showForm = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly currentPage = signal(1);
  readonly deletingId = signal<number | null>(null);

  readonly filterForm = this.fb.group({
    dataInicio: [''],
    dataFim: [''],
    descricao: [''],
    status: ['' as EntityStatus | ''],
  });

  readonly upsertForm = this.fb.group({
    data: ['', [Validators.required]],
    descricao: ['', [Validators.maxLength(255)]],
  });

  ngOnInit(): void {
    this.loadRepertoires();
  }

  loadRepertoires(): void {
    this.loading.set(true);
    const filters = this.filterForm.getRawValue();

    this.repertoireService
      .list({
        dataInicio: filters.dataInicio || undefined,
        dataFim: filters.dataFim || undefined,
        descricao: filters.descricao.trim() || undefined,
        status: filters.status || undefined,
        page: this.currentPage(),
        limit: 10,
      })
      .subscribe({
        next: (res) => {
          this.repertoires.set(res.data);
          this.meta.set(res.meta);
          this.loading.set(false);
        },
        error: () => {
          this.loading.set(false);
        },
      });
  }

  applyFilters(): void {
    this.errorBanner.clear();
    this.currentPage.set(1);
    this.loadRepertoires();
  }

  clearFilters(): void {
    this.errorBanner.clear();
    this.filterForm.reset({ dataInicio: '', dataFim: '', descricao: '', status: '' });
    this.currentPage.set(1);
    this.loadRepertoires();
  }

  goToPage(page: number): void {
    this.currentPage.set(page);
    this.loadRepertoires();
  }

  openCreateForm(): void {
    this.errorBanner.clear();
    this.editingId.set(null);
    this.upsertForm.reset({ data: '', descricao: '' });
    this.showForm.set(true);
  }

  openEditForm(item: RepertoireSummary): void {
    this.errorBanner.clear();
    this.editingId.set(item.id);
    this.upsertForm.reset({
      data: this.toInputDate(item.data),
      descricao: item.descricao ?? '',
    });
    this.showForm.set(true);
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.editingId.set(null);
  }

  saveRepertoire(): void {
    if (this.upsertForm.invalid || this.saving()) {
      return;
    }

    this.errorBanner.clear();
    this.saving.set(true);

    const raw = this.upsertForm.getRawValue();
    const payload = {
      data: raw.data,
      descricao: normalizeNullableText(raw.descricao),
    };

    const id = this.editingId();
    const request$ = id
      ? this.repertoireService.update(id, payload)
      : this.repertoireService.create(payload);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.cancelForm();
        this.loadRepertoires();
      },
      error: () => {
        this.saving.set(false);
      },
    });
  }

  toggleStatus(item: RepertoireSummary): void {
    this.errorBanner.clear();
    const nextStatus: EntityStatus = item.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

    this.repertoireService.updateStatus(item.id, nextStatus).subscribe({
      next: () => this.loadRepertoires(),
    });
  }

  deleteRepertoire(item: RepertoireSummary): void {
    const label = `${this.formatDate(item.data)}${item.descricao ? ` — ${item.descricao}` : ''}`;
    if (
      this.deletingId() ||
      !confirm(`Excluir o repertório "${label}"? Esta ação não pode ser desfeita.`)
    ) {
      return;
    }

    this.errorBanner.clear();
    this.deletingId.set(item.id);

    this.repertoireService.remove(item.id).subscribe({
      next: () => {
        this.deletingId.set(null);
        if (this.editingId() === item.id) {
          this.cancelForm();
        }
        if (this.repertoires().length === 1 && this.currentPage() > 1) {
          this.currentPage.update((page) => page - 1);
        }
        this.loadRepertoires();
      },
      error: () => {
        this.deletingId.set(null);
      },
    });
  }

  formatDate(value: string): string {
    return value.slice(0, 10);
  }

  private toInputDate(value: string): string {
    return value.slice(0, 10);
  }
}
