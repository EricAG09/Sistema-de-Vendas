import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';

import { ApiService } from './api.service';
import { StorageService } from './storage.service';
import { AuthResponse, LoginPayload, RegisterPayload, User } from '../models/auth.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly storage = inject(StorageService);
  private readonly userState = signal<User | null>(this.storage.getUser());

  readonly user = computed(() => this.userState());
  readonly isAuthenticated = computed(() => Boolean(this.storage.getToken()));

  login(payload: LoginPayload): Observable<AuthResponse> {
    return this.api.post<AuthResponse>('/auth/login', payload).pipe(tap((response) => this.setSession(response)));
  }

  register(payload: RegisterPayload): Observable<AuthResponse> {
    return this.api.post<AuthResponse>('/auth/register', payload).pipe(tap((response) => this.setSession(response)));
  }

  logout(): void {
    this.storage.clearSession();
    this.userState.set(null);
  }

  private setSession(response: AuthResponse): void {
    this.storage.setSession(response.access_token, response.user);
    this.userState.set(response.user);
  }
}
