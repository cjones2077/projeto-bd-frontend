import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ErrorBannerService } from '../../core/services/error-banner.service';
import { normalizeNullableText } from '../../core/services/http-params';
import { MusicianService } from '../../core/services/musician.service';
import { RepertoireService } from '../../core/services/repertoire.service';
import { SongService } from '../../core/services/song.service';
import { InstrumentSummary } from '../../shared/models/instrument.model';
import { Musician } from '../../shared/models/musician.model';
import {
  RepertoireDetail,
  RepertoireMusicianItem,
  RepertoireSongItem,
} from '../../shared/models/repertoire.model';
import { SongDetail, SongSummary } from '../../shared/models/song.model';

@Component({
  selector: 'app-repertoire-detail',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './repertoire-detail.component.html',
})
export class RepertoireDetailComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly repertoireService = inject(RepertoireService);
  private readonly songService = inject(SongService);
  private readonly musicianService = inject(MusicianService);
  private readonly errorBanner = inject(ErrorBannerService);

  readonly loading = signal(true);
  readonly repertoire = signal<RepertoireDetail | null>(null);
  readonly activeSongs = signal<SongSummary[]>([]);
  readonly activeMusicians = signal<Musician[]>([]);
  readonly selectedMusicianId = signal<number | null>(null);

  readonly busySongAction = signal(false);
  readonly busyMusicianAction = signal(false);
  readonly editingSongId = signal<number | null>(null);

  readonly loadingSongModal = signal(false);
  readonly selectedSongModal = signal<SongDetail | null>(null);

  readonly availableSongs = computed(() => {
    const existingIds = new Set(this.repertoire()?.musicas.map((m) => m.musicaId) ?? []);
    return this.activeSongs().filter((s) => !existingIds.has(s.id));
  });

  readonly availableMusicians = computed(() => {
    const scheduledIds = new Set(this.repertoire()?.musicos.map((m) => m.musicoId) ?? []);
    return this.activeMusicians().filter((m) => !scheduledIds.has(m.id));
  });

  readonly selectedMusicianInstruments = computed<InstrumentSummary[]>(() => {
    const musicianId = this.selectedMusicianId();
    if (!musicianId) {
      return [];
    }
    const found = this.activeMusicians().find((m) => m.id === musicianId);
    return found?.instrumentos ?? [];
  });

  readonly addSongForm = this.fb.group({
    musicaId: ['', [Validators.required]],
    tomExecucao: ['', [Validators.maxLength(10)]],
  });

  readonly editSongKeyForm = this.fb.group({
    tomExecucao: ['', [Validators.maxLength(10)]],
  });

  readonly addMusicianForm = this.fb.group({
    musicoId: ['', [Validators.required]],
    instrumentoId: [''],
  });

  private repertoireId = 0;

  ngOnInit(): void {
    this.repertoireId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadDetail();

    if (this.authService.isAdmin()) {
      this.loadAdminLookups();
    }
  }

  loadDetail(): void {
    this.loading.set(true);
    this.repertoireService.getById(this.repertoireId).subscribe({
      next: (res) => {
        this.repertoire.set(res.data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
      },
    });
  }

  private loadAdminLookups(): void {
    this.songService.list({ status: 'ACTIVE', limit: 100 }).subscribe({
      next: (res) => this.activeSongs.set(res.data),
    });

    this.musicianService.list({ status: 'ACTIVE', limit: 100 }).subscribe({
      next: (res) => this.activeMusicians.set(res.data),
    });
  }

  addSong(): void {
    if (this.addSongForm.invalid || this.busySongAction()) {
      return;
    }

    this.errorBanner.clear();
    this.busySongAction.set(true);

    const raw = this.addSongForm.getRawValue();
    this.repertoireService
      .addSong(this.repertoireId, {
        musicaId: Number(raw.musicaId),
        tomExecucao: normalizeNullableText(raw.tomExecucao),
      })
      .subscribe({
        next: () => {
          this.busySongAction.set(false);
          this.addSongForm.reset({ musicaId: '', tomExecucao: '' });
          this.loadDetail();
        },
        error: () => {
          this.busySongAction.set(false);
        },
      });
  }

  startEditSongKey(song: RepertoireSongItem): void {
    this.errorBanner.clear();
    this.editingSongId.set(song.musicaId);
    this.editSongKeyForm.reset({ tomExecucao: song.tomExecucao ?? '' });
  }

  cancelEditSongKey(): void {
    this.editingSongId.set(null);
  }

  saveSongKey(song: RepertoireSongItem): void {
    if (this.busySongAction()) {
      return;
    }

    this.errorBanner.clear();
    this.busySongAction.set(true);

    const raw = this.editSongKeyForm.getRawValue();
    this.repertoireService
      .updateSong(this.repertoireId, song.musicaId, {
        tomExecucao: normalizeNullableText(raw.tomExecucao),
      })
      .subscribe({
        next: () => {
          this.busySongAction.set(false);
          this.editingSongId.set(null);
          this.loadDetail();
        },
        error: () => {
          this.busySongAction.set(false);
        },
      });
  }

  moveSong(index: number, delta: -1 | 1): void {
    const rep = this.repertoire();
    if (!rep || this.busySongAction()) {
      return;
    }

    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= rep.musicas.length) {
      return;
    }

    const reordered = [...rep.musicas];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    const payload = {
      musicas: reordered.map((item, idx) => ({
        musicaId: item.musicaId,
        ordem: idx + 1,
      })),
    };

    this.errorBanner.clear();
    this.busySongAction.set(true);

    this.repertoireService.reorderSongs(this.repertoireId, payload).subscribe({
      next: (res) => {
        this.busySongAction.set(false);
        this.repertoire.set({ ...rep, musicas: res.data });
      },
      error: () => {
        this.busySongAction.set(false);
      },
    });
  }

  removeSong(songId: number): void {
    if (this.busySongAction()) {
      return;
    }

    this.errorBanner.clear();
    this.busySongAction.set(true);

    this.repertoireService.removeSong(this.repertoireId, songId).subscribe({
      next: () => {
        this.busySongAction.set(false);
        this.loadDetail();
      },
      error: () => {
        this.busySongAction.set(false);
      },
    });
  }

  onMusicianSelected(event: Event): void {
    const rawId = (event.target as HTMLSelectElement).value;
    const parsed = rawId ? Number(rawId) : null;
    this.selectedMusicianId.set(parsed);
    this.addMusicianForm.controls.instrumentoId.setValue('');
  }

  addMusician(): void {
    if (this.addMusicianForm.invalid || this.busyMusicianAction()) {
      return;
    }

    this.errorBanner.clear();
    this.busyMusicianAction.set(true);

    const raw = this.addMusicianForm.getRawValue();
    this.repertoireService
      .addMusician(this.repertoireId, {
        musicoId: Number(raw.musicoId),
        instrumentoId: raw.instrumentoId ? Number(raw.instrumentoId) : null,
      })
      .subscribe({
        next: () => {
          this.busyMusicianAction.set(false);
          this.selectedMusicianId.set(null);
          this.addMusicianForm.reset({ musicoId: '', instrumentoId: '' });
          this.loadDetail();
        },
        error: () => {
          this.busyMusicianAction.set(false);
        },
      });
  }

  removeMusician(item: RepertoireMusicianItem): void {
    if (this.busyMusicianAction()) {
      return;
    }

    this.errorBanner.clear();
    this.busyMusicianAction.set(true);

    this.repertoireService.removeMusician(this.repertoireId, item.musicoId).subscribe({
      next: () => {
        this.busyMusicianAction.set(false);
        this.loadDetail();
      },
      error: () => {
        this.busyMusicianAction.set(false);
      },
    });
  }

  openSongModal(songId: number): void {
    this.errorBanner.clear();
    this.selectedSongModal.set(null);
    this.loadingSongModal.set(true);

    this.songService.getById(songId).subscribe({
      next: (res) => {
        this.selectedSongModal.set(res.data);
        this.loadingSongModal.set(false);
      },
      error: () => {
        this.loadingSongModal.set(false);
      },
    });
  }

  closeSongModal(): void {
    this.loadingSongModal.set(false);
    this.selectedSongModal.set(null);
  }
}
