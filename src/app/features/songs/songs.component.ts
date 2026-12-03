import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ErrorBannerService } from '../../core/services/error-banner.service';
import { normalizeNullableText } from '../../core/services/http-params';
import { SongService } from '../../core/services/song.service';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { EntityStatus, PaginationMeta } from '../../shared/models/api.model';
import {
  SongAttachment,
  SongDetail,
  SongLink,
  SongSummary,
} from '../../shared/models/song.model';

@Component({
  selector: 'app-songs',
  standalone: true,
  imports: [ReactiveFormsModule, PaginationComponent],
  templateUrl: './songs.component.html',
})
export class SongsComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly songService = inject(SongService);
  private readonly errorBanner = inject(ErrorBannerService);

  readonly songs = signal<SongSummary[]>([]);
  readonly meta = signal<PaginationMeta>({ page: 1, limit: 20, total: 0 });
  readonly currentPage = signal(1);
  readonly loading = signal(false);

  readonly showSongForm = signal(false);
  readonly editingSongId = signal<number | null>(null);
  readonly savingSong = signal(false);
  readonly deletingSongId = signal<number | null>(null);

  readonly loadingDetail = signal(false);
  readonly selectedSong = signal<SongDetail | null>(null);
  readonly savingDetailItem = signal(false);
  readonly editingLinkId = signal<number | null>(null);
  readonly editingAttachmentId = signal<number | null>(null);

  readonly filterForm = this.fb.group({
    titulo: [''],
    grupoAutor: [''],
    tom: [''],
    status: ['' as EntityStatus | ''],
  });

  readonly songForm = this.fb.group({
    titulo: ['', [Validators.required, Validators.maxLength(150)]],
    grupoAutor: ['', [Validators.maxLength(150)]],
    tom: ['', [Validators.maxLength(10)]],
    descricao: ['', [Validators.maxLength(255)]],
  });

  readonly linkForm = this.fb.group({
    url: ['', [Validators.required, Validators.maxLength(500)]],
    descricao: ['', [Validators.maxLength(255)]],
  });

  readonly attachmentForm = this.fb.group({
    nome: ['', [Validators.maxLength(100)]],
    conteudo: ['', [Validators.required, Validators.maxLength(4000)]],
  });

  ngOnInit(): void {
    this.loadSongs();
  }

  loadSongs(): void {
    this.loading.set(true);
    const f = this.filterForm.getRawValue();

    this.songService
      .list({
        titulo: f.titulo.trim() || undefined,
        grupoAutor: f.grupoAutor.trim() || undefined,
        tom: f.tom.trim() || undefined,
        status: f.status || undefined,
        page: this.currentPage(),
        limit: 20,
      })
      .subscribe({
        next: (res) => {
          this.songs.set(res.data);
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
    this.loadSongs();
  }

  clearFilters(): void {
    this.errorBanner.clear();
    this.filterForm.reset({ titulo: '', grupoAutor: '', tom: '', status: '' });
    this.currentPage.set(1);
    this.loadSongs();
  }

  goToPage(page: number): void {
    this.currentPage.set(page);
    this.loadSongs();
  }

  openCreateForm(): void {
    this.errorBanner.clear();
    this.editingSongId.set(null);
    this.songForm.reset({ titulo: '', grupoAutor: '', tom: '', descricao: '' });
    this.showSongForm.set(true);
  }

  openEditForm(song: SongSummary): void {
    this.errorBanner.clear();
    this.editingSongId.set(song.id);
    this.songForm.reset({
      titulo: song.titulo,
      grupoAutor: song.grupoAutor ?? '',
      tom: song.tom ?? '',
      descricao: song.descricao ?? '',
    });
    this.showSongForm.set(true);
  }

  cancelSongForm(): void {
    this.showSongForm.set(false);
    this.editingSongId.set(null);
  }

  saveSong(): void {
    if (this.songForm.invalid || this.savingSong()) {
      return;
    }

    this.errorBanner.clear();
    this.savingSong.set(true);

    const raw = this.songForm.getRawValue();
    const payload = {
      titulo: raw.titulo.trim(),
      grupoAutor: normalizeNullableText(raw.grupoAutor),
      tom: normalizeNullableText(raw.tom),
      descricao: normalizeNullableText(raw.descricao),
    };

    const id = this.editingSongId();
    const request$ = id ? this.songService.update(id, payload) : this.songService.create(payload);

    request$.subscribe({
      next: () => {
        this.savingSong.set(false);
        this.cancelSongForm();
        this.loadSongs();
      },
      error: () => {
        this.savingSong.set(false);
      },
    });
  }

  toggleStatus(song: SongSummary): void {
    this.errorBanner.clear();
    const nextStatus: EntityStatus = song.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

    this.songService.updateStatus(song.id, nextStatus).subscribe({
      next: () => this.loadSongs(),
    });
  }

  deleteSong(song: SongSummary): void {
    if (
      this.deletingSongId() ||
      !confirm(`Excluir a música "${song.titulo}"? Os links e anexos dela também serão excluídos.`)
    ) {
      return;
    }

    this.errorBanner.clear();
    this.deletingSongId.set(song.id);

    this.songService.remove(song.id).subscribe({
      next: () => {
        this.deletingSongId.set(null);
        if (this.editingSongId() === song.id) {
          this.cancelSongForm();
        }
        if (this.songs().length === 1 && this.currentPage() > 1) {
          this.currentPage.update((page) => page - 1);
        }
        this.loadSongs();
      },
      error: () => {
        this.deletingSongId.set(null);
      },
    });
  }

  openDetailModal(songId: number): void {
    this.errorBanner.clear();
    this.cancelEditLink();
    this.cancelEditAttachment();
    this.loadingDetail.set(true);

    this.songService.getById(songId).subscribe({
      next: (res) => {
        this.selectedSong.set(res.data);
        this.loadingDetail.set(false);
      },
      error: () => {
        this.loadingDetail.set(false);
      },
    });
  }

  closeDetailModal(): void {
    this.loadingDetail.set(false);
    this.selectedSong.set(null);
    this.cancelEditLink();
    this.cancelEditAttachment();
  }

  private reloadDetail(): void {
    const current = this.selectedSong();
    if (!current) {
      return;
    }
    this.songService.getById(current.id).subscribe({
      next: (res) => this.selectedSong.set(res.data),
    });
  }

  editLink(link: SongLink): void {
    this.editingLinkId.set(link.id);
    this.linkForm.reset({
      url: link.url,
      descricao: link.descricao ?? '',
    });
  }

  cancelEditLink(): void {
    this.editingLinkId.set(null);
    this.linkForm.reset({ url: '', descricao: '' });
  }

  saveLink(): void {
    const song = this.selectedSong();
    if (!song || this.linkForm.invalid || this.savingDetailItem()) {
      return;
    }

    this.errorBanner.clear();
    this.savingDetailItem.set(true);

    const raw = this.linkForm.getRawValue();
    const payload = {
      url: raw.url.trim(),
      descricao: normalizeNullableText(raw.descricao),
    };

    const linkId = this.editingLinkId();
    const req$ = linkId
      ? this.songService.updateLink(song.id, linkId, payload)
      : this.songService.createLink(song.id, payload);

    req$.subscribe({
      next: () => {
        this.savingDetailItem.set(false);
        this.cancelEditLink();
        this.reloadDetail();
      },
      error: () => {
        this.savingDetailItem.set(false);
      },
    });
  }

  deleteLink(linkId: number): void {
    const song = this.selectedSong();
    if (!song || this.savingDetailItem()) {
      return;
    }

    this.errorBanner.clear();
    this.savingDetailItem.set(true);

    this.songService.deleteLink(song.id, linkId).subscribe({
      next: () => {
        this.savingDetailItem.set(false);
        this.reloadDetail();
      },
      error: () => {
        this.savingDetailItem.set(false);
      },
    });
  }

  editAttachment(attachment: SongAttachment): void {
    this.editingAttachmentId.set(attachment.id);
    this.attachmentForm.reset({
      nome: attachment.nome ?? '',
      conteudo: attachment.conteudo,
    });
  }

  cancelEditAttachment(): void {
    this.editingAttachmentId.set(null);
    this.attachmentForm.reset({ nome: '', conteudo: '' });
  }

  saveAttachment(): void {
    const song = this.selectedSong();
    if (!song || this.attachmentForm.invalid || this.savingDetailItem()) {
      return;
    }

    this.errorBanner.clear();
    this.savingDetailItem.set(true);

    const raw = this.attachmentForm.getRawValue();
    const payload = {
      nome: normalizeNullableText(raw.nome),
      conteudo: raw.conteudo,
    };

    const attachmentId = this.editingAttachmentId();
    const req$ = attachmentId
      ? this.songService.updateAttachment(song.id, attachmentId, payload)
      : this.songService.createAttachment(song.id, payload);

    req$.subscribe({
      next: () => {
        this.savingDetailItem.set(false);
        this.cancelEditAttachment();
        this.reloadDetail();
      },
      error: () => {
        this.savingDetailItem.set(false);
      },
    });
  }

  deleteAttachment(attachmentId: number): void {
    const song = this.selectedSong();
    if (!song || this.savingDetailItem()) {
      return;
    }

    this.errorBanner.clear();
    this.savingDetailItem.set(true);

    this.songService.deleteAttachment(song.id, attachmentId).subscribe({
      next: () => {
        this.savingDetailItem.set(false);
        this.reloadDetail();
      },
      error: () => {
        this.savingDetailItem.set(false);
      },
    });
  }
}
