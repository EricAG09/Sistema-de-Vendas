import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Client, ClientPayload } from '../../core/models/client.model';
import { SpinnerComponent } from '../../shared/components/spinner.component';

@Component({
  selector: 'app-client-form',
  standalone: true,
  imports: [ReactiveFormsModule, SpinnerComponent],
  templateUrl: './client-form.component.html',
})
export class ClientFormComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);

  @Input() editing: Client | null = null;
  @Input() submitting = false;
  @Output() save = new EventEmitter<ClientPayload>();
  @Output() cancel = new EventEmitter<void>();

  readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    phone: [''],
    email: ['', [Validators.email]],
  });

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['editing']) return;
    if (this.editing) {
      this.form.setValue({
        name: this.editing.name,
        phone: this.editing.phone ?? '',
        email: this.editing.email ?? '',
      });
    } else {
      this.form.reset({ name: '', phone: '', email: '' });
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.save.emit({
      name: v.name ?? '',
      phone: v.phone?.trim() || null,
      email: v.email?.trim() || null,
    });
  }
}
