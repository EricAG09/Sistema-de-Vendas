import { Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

import { Client, ClientPayload } from '../../core/models/client.model';
import { PageHeaderComponent } from '../../shared/components/page-header.component';
import { ClientFormComponent } from './client-form.component';
import { ClientListComponent } from './client-list.component';
import { ClientsService } from './clients.service';

@Component({
  standalone: true,
  imports: [PageHeaderComponent, ClientFormComponent, ClientListComponent],
  templateUrl: './clients.component.html',
})
export class ClientsComponent implements OnInit {
  private readonly service = inject(ClientsService);

  clients: Client[] = [];
  editing: Client | null = null;
  submitting = false;
  feedback: string | null = null;
  feedbackType: 'success' | 'error' | null = null;

  ngOnInit(): void {
    this.load();
  }

  save(payload: ClientPayload): void {
    if (this.submitting) return;
    this.submitting = true;
    this.feedback = null;
    this.feedbackType = null;
    const request$ = this.editing
      ? this.service.update(this.editing.id, payload)
      : this.service.create(payload);
    request$
      .subscribe({
        next: () => {
          this.feedback = this.editing ? 'Cliente atualizado com sucesso.' : 'Cliente cadastrado com sucesso.';
          this.feedbackType = 'success';
          this.clearEditing();
          this.load();
        },
        error: (err: HttpErrorResponse) => {
          const detail = (err.error && (err.error.detail || err.error.message)) || err.message;
          this.feedback = `Não foi possível salvar o cliente: ${detail}`;
          this.feedbackType = 'error';
        },
      })
      .add(() => (this.submitting = false));
  }

  setEditing(client: Client): void {
    this.editing = client;
    this.feedback = null;
    this.feedbackType = null;
  }

  clearEditing(): void {
    this.editing = null;
  }

  remove(id: number): void {
    this.service.delete(id).subscribe(() => this.load());
  }

  private load(): void {
    this.service.list().subscribe((data) => (this.clients = data));
  }
}
