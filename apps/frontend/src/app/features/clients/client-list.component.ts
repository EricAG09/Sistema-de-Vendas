import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

import { Client } from '../../core/models/client.model';
import { EmptyStateComponent } from '../../shared/components/empty-state.component';

@Component({
  selector: 'app-client-list',
  standalone: true,
  imports: [EmptyStateComponent],
  templateUrl: './client-list.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClientListComponent {
  @Input() clients: Client[] = [];
  @Output() edit = new EventEmitter<Client>();
  @Output() remove = new EventEmitter<number>();
}
