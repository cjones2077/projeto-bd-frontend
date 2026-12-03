import { Component, OnInit, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ErrorBannerService } from '../../core/services/error-banner.service';
import { normalizeNullableText } from '../../core/services/http-params';
import { InstrumentService } from '../../core/services/instrument.service';
import { MusicianService } from '../../core/services/musician.service';
import { UserService } from '../../core/services/user.service';
import { PaginationComponent } from '../../shared/components/pagination.component';
import { EntityStatus, PaginationMeta, UserRole } from '../../shared/models/api.model';
import { Instrument } from '../../shared/models/instrument.model';
import { Musician } from '../../shared/models/musician.model';
import { User } from '../../shared/models/user.model';

type CadastrosTab = 'musicos' | 'instrumentos' | 'usuarios';

@Component({
  selector: 'app-cadastros',
  standalone: true,
  imports: [ReactiveFormsModule, PaginationComponent],
  templateUrl: './cadastros.component.html',
})
export class CadastrosComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly musicianService = inject(MusicianService);
  private readonly instrumentService = inject(InstrumentService);
  private readonly userService = inject(UserService);
  private readonly errorBanner = inject(ErrorBannerService);

  readonly activeTab = signal<CadastrosTab>('musicos');

  // Músicos
  readonly musicians = signal<Musician[]>([]);
  readonly musiciansMeta = signal<PaginationMeta>({ page: 1, limit: 10, total: 0 });
  readonly musiciansPage = signal(1);
  readonly loadingMusicians = signal(false);
  readonly savingMusician = signal(false);
  readonly editingMusicianId = signal<number | null>(null);
  readonly activeInstruments = signal<Instrument[]>([]);
  readonly selectedInstrumentIds = signal<number[]>([]);
  readonly deletingMusicianId = signal<number | null>(null);

  // Instrumentos
  readonly instruments = signal<Instrument[]>([]);
  readonly instrumentsMeta = signal<PaginationMeta>({ page: 1, limit: 10, total: 0 });
  readonly instrumentsPage = signal(1);
  readonly loadingInstruments = signal(false);
  readonly savingInstrument = signal(false);
  readonly editingInstrumentId = signal<number | null>(null);

  // Usuários
  readonly users = signal<User[]>([]);
  readonly usersMeta = signal<PaginationMeta>({ page: 1, limit: 10, total: 0 });
  readonly usersPage = signal(1);
  readonly loadingUsers = signal(false);
  readonly savingUser = signal(false);
  readonly deletingUserId = signal<number | null>(null);

  readonly musicianFilterForm = this.fb.group({
    nome: [''],
    status: ['' as EntityStatus | ''],
  });

  readonly musicianForm = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    descricao: ['', [Validators.maxLength(255)]],
  });

  readonly createInstrumentForm = this.fb.group({
    nome: ['', [Validators.required, Validators.maxLength(100)]],
  });

  readonly editInstrumentForm = this.fb.group({
    nome: ['', [Validators.required, Validators.maxLength(100)]],
    status: ['ACTIVE' as EntityStatus, [Validators.required]],
  });

  readonly createUserForm = this.fb.group({
    nome: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
    senha: ['', [Validators.required, Validators.minLength(6), Validators.maxLength(100)]],
    role: ['USER' as UserRole, [Validators.required]],
  });

  ngOnInit(): void {
    const initialTab = this.route.snapshot.data['tab'] as CadastrosTab | undefined;
    if (initialTab && (initialTab !== 'usuarios' || this.authService.isAdmin())) {
      this.activeTab.set(initialTab);
    }

    this.loadActiveInstruments();
    this.loadMusicians();
    this.loadInstruments();

    if (this.authService.isAdmin()) {
      this.loadUsers();
    }
  }

  selectTab(tab: CadastrosTab): void {
    if (tab === 'usuarios' && !this.authService.isAdmin()) {
      return;
    }
    this.errorBanner.clear();
    this.activeTab.set(tab);
  }

  // --- Músicos ---
  loadActiveInstruments(): void {
    this.instrumentService.list({ status: 'ACTIVE', limit: 100 }).subscribe({
      next: (res) => this.activeInstruments.set(res.data),
    });
  }

  loadMusicians(): void {
    this.loadingMusicians.set(true);
    const f = this.musicianFilterForm.getRawValue();

    this.musicianService
      .list({
        nome: f.nome.trim() || undefined,
        status: f.status || undefined,
        page: this.musiciansPage(),
        limit: 10,
      })
      .subscribe({
        next: (res) => {
          this.musicians.set(res.data);
          this.musiciansMeta.set(res.meta);
          this.loadingMusicians.set(false);
        },
        error: () => this.loadingMusicians.set(false),
      });
  }

  filterMusicians(): void {
    this.errorBanner.clear();
    this.musiciansPage.set(1);
    this.loadMusicians();
  }

  goMusiciansPage(page: number): void {
    this.musiciansPage.set(page);
    this.loadMusicians();
  }

  toggleMusicianInstrument(instrumentId: number): void {
    const current = this.selectedInstrumentIds();
    if (current.includes(instrumentId)) {
      this.selectedInstrumentIds.set(current.filter((id) => id !== instrumentId));
    } else {
      this.selectedInstrumentIds.set([...current, instrumentId]);
    }
  }

  editMusician(musician: Musician): void {
    this.errorBanner.clear();
    this.editingMusicianId.set(musician.id);
    this.musicianForm.reset({
      nome: musician.nome,
      descricao: musician.descricao ?? '',
    });
    this.selectedInstrumentIds.set(musician.instrumentos.map((i) => i.id));
  }

  resetMusicianForm(): void {
    this.editingMusicianId.set(null);
    this.musicianForm.reset({ nome: '', descricao: '' });
    this.selectedInstrumentIds.set([]);
  }

  saveMusician(): void {
    if (this.musicianForm.invalid || this.savingMusician()) {
      return;
    }

    this.errorBanner.clear();
    this.savingMusician.set(true);

    const raw = this.musicianForm.getRawValue();
    const payload = {
      nome: raw.nome.trim(),
      descricao: normalizeNullableText(raw.descricao),
      instrumentosIds: this.selectedInstrumentIds(),
    };

    const id = this.editingMusicianId();
    const req$ = id ? this.musicianService.update(id, payload) : this.musicianService.create(payload);

    req$.subscribe({
      next: () => {
        this.savingMusician.set(false);
        this.resetMusicianForm();
        this.loadMusicians();
      },
      error: () => this.savingMusician.set(false),
    });
  }

  toggleMusicianStatus(musician: Musician): void {
    this.errorBanner.clear();
    const nextStatus: EntityStatus = musician.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    this.musicianService.updateStatus(musician.id, nextStatus).subscribe({
      next: () => this.loadMusicians(),
    });
  }

  deleteMusician(musician: Musician): void {
    if (
      this.deletingMusicianId() ||
      !confirm(`Excluir o músico "${musician.nome}"? Esta ação não pode ser desfeita.`)
    ) {
      return;
    }

    this.errorBanner.clear();
    this.deletingMusicianId.set(musician.id);

    this.musicianService.remove(musician.id).subscribe({
      next: () => {
        this.deletingMusicianId.set(null);
        if (this.editingMusicianId() === musician.id) {
          this.resetMusicianForm();
        }
        if (this.musicians().length === 1 && this.musiciansPage() > 1) {
          this.musiciansPage.update((page) => page - 1);
        }
        this.loadMusicians();
      },
      error: () => this.deletingMusicianId.set(null),
    });
  }

  formatMusicianInstruments(musician: Musician): string {
    if (musician.instrumentos.length === 0) {
      return '—';
    }
    return musician.instrumentos.map((i) => i.nome).join(', ');
  }

  // --- Instrumentos ---
  loadInstruments(): void {
    this.loadingInstruments.set(true);
    this.instrumentService.list({ page: this.instrumentsPage(), limit: 10 }).subscribe({
      next: (res) => {
        this.instruments.set(res.data);
        this.instrumentsMeta.set(res.meta);
        this.loadingInstruments.set(false);
      },
      error: () => this.loadingInstruments.set(false),
    });
  }

  goInstrumentsPage(page: number): void {
    this.instrumentsPage.set(page);
    this.loadInstruments();
  }

  createInstrument(): void {
    if (this.createInstrumentForm.invalid || this.savingInstrument()) {
      return;
    }

    this.errorBanner.clear();
    this.savingInstrument.set(true);

    const nome = this.createInstrumentForm.controls.nome.value.trim();
    this.instrumentService.create({ nome }).subscribe({
      next: () => {
        this.savingInstrument.set(false);
        this.createInstrumentForm.reset({ nome: '' });
        this.loadInstruments();
        this.loadActiveInstruments();
      },
      error: () => this.savingInstrument.set(false),
    });
  }

  startInstrumentEdit(inst: Instrument): void {
    this.errorBanner.clear();
    this.editingInstrumentId.set(inst.id);
    this.editInstrumentForm.reset({ nome: inst.nome, status: inst.status });
  }

  cancelInstrumentEdit(): void {
    this.editingInstrumentId.set(null);
  }

  saveInstrumentEdit(inst: Instrument): void {
    if (this.editInstrumentForm.invalid || this.savingInstrument()) {
      return;
    }

    this.errorBanner.clear();
    this.savingInstrument.set(true);

    const raw = this.editInstrumentForm.getRawValue();
    this.instrumentService
      .update(inst.id, { nome: raw.nome.trim(), status: raw.status })
      .subscribe({
        next: () => {
          this.savingInstrument.set(false);
          this.editingInstrumentId.set(null);
          this.loadInstruments();
          this.loadActiveInstruments();
        },
        error: () => this.savingInstrument.set(false),
      });
  }

  deleteInstrument(id: number): void {
    this.errorBanner.clear();
    this.instrumentService.remove(id).subscribe({
      next: () => {
        this.loadInstruments();
        this.loadActiveInstruments();
      },
    });
  }

  // --- Usuários ---
  loadUsers(): void {
    this.loadingUsers.set(true);
    this.userService.list({ page: this.usersPage(), limit: 10 }).subscribe({
      next: (res) => {
        this.users.set(res.data);
        this.usersMeta.set(res.meta);
        this.loadingUsers.set(false);
      },
      error: () => this.loadingUsers.set(false),
    });
  }

  goUsersPage(page: number): void {
    this.usersPage.set(page);
    this.loadUsers();
  }

  createUser(): void {
    if (this.createUserForm.invalid || this.savingUser()) {
      return;
    }

    this.errorBanner.clear();
    this.savingUser.set(true);

    const raw = this.createUserForm.getRawValue();
    this.userService
      .create({
        nome: raw.nome.trim(),
        email: raw.email.trim(),
        senha: raw.senha,
        role: raw.role,
      })
      .subscribe({
        next: () => {
          this.savingUser.set(false);
          this.createUserForm.reset({ nome: '', email: '', senha: '', role: 'USER' });
          this.loadUsers();
        },
        error: () => this.savingUser.set(false),
      });
  }

  toggleUserRole(user: User): void {
    this.errorBanner.clear();
    const nextRole: UserRole = user.role === 'ADMIN' ? 'USER' : 'ADMIN';
    this.userService.updateRole(user.id, nextRole).subscribe({
      next: () => this.loadUsers(),
    });
  }

  deleteUser(user: User): void {
    if (
      this.deletingUserId() ||
      !confirm(`Excluir o usuário "${user.nome}" (${user.email})? Esta ação não pode ser desfeita.`)
    ) {
      return;
    }

    this.errorBanner.clear();
    this.deletingUserId.set(user.id);

    this.userService.remove(user.id).subscribe({
      next: () => {
        this.deletingUserId.set(null);
        if (this.users().length === 1 && this.usersPage() > 1) {
          this.usersPage.update((page) => page - 1);
        }
        this.loadUsers();
      },
      error: () => this.deletingUserId.set(null),
    });
  }

  toggleUserStatus(user: User): void {
    this.errorBanner.clear();
    const nextStatus: EntityStatus = user.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    this.userService.updateStatus(user.id, nextStatus).subscribe({
      next: () => this.loadUsers(),
    });
  }
}
