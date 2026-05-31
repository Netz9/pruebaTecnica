import { Component, EventEmitter, Output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LucideAngularModule } from 'lucide-angular';
import { TranslateModule } from '@ngx-translate/core';
import { debounceTime, distinctUntilChanged, filter, map } from 'rxjs';

// Buscador. Emite el término ya filtrado con debounce y sin repetidos; no
// conoce la API ni el estado. No usa botón de buscar.
@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [ReactiveFormsModule, LucideAngularModule, TranslateModule],
  templateUrl: './search-bar.component.html',
  styleUrl: './search-bar.component.scss',
})
export class SearchBarComponent {
  // Emite el término de búsqueda ya depurado.
  @Output() readonly search = new EventEmitter<string>();

  readonly control = new FormControl('', { nonNullable: true });

  constructor() {
    this.control.valueChanges
      .pipe(
        map((term) => term.trim()),
        debounceTime(500),
        distinctUntilChanged(),
        filter((term) => term.length >= 2),
        takeUntilDestroyed()
      )
      .subscribe((term) => this.search.emit(term));
  }
}
