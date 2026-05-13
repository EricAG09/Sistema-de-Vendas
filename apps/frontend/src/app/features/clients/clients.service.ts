import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from '../../core/services/api.service';
import { Client, ClientPayload } from '../../core/models/client.model';

@Injectable({ providedIn: 'root' })
export class ClientsService {
  constructor(private readonly api: ApiService) {}

  list(): Observable<Client[]> {
    return this.api.get<Client[]>('/clients');
  }

  create(payload: ClientPayload): Observable<Client> {
    return this.api.post<Client>('/clients', payload);
  }

  update(id: number, payload: ClientPayload): Observable<Client> {
    return this.api.put<Client>(`/clients/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`/clients/${id}`);
  }
}
