import { Component, ElementRef, HostListener, computed, inject, signal } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { LANGUAGES, SettingsService } from '../../../../core/services/settings.service';

/**
 * Language dropdown. Reads and writes the selected language through
 * SettingsService and closes on outside click or Escape.
 */
@Component({
  selector: 'app-language-selector',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './language-selector.component.html',
  styleUrl: './language-selector.component.scss',
})
export class LanguageSelectorComponent {
  private readonly settings = inject(SettingsService);
  private readonly host = inject(ElementRef<HTMLElement>);

  readonly languages = LANGUAGES;
  readonly current = this.settings.lang;

  readonly currentLabel = computed(
    () => this.languages.find((l) => l.code === this.current())?.label ?? this.current()
  );

  readonly open = signal(false);

  toggle(): void {
    this.open.update((v) => !v);
  }

  close(): void {
    this.open.set(false);
  }

  choose(code: string): void {
    this.settings.setLang(code);
    this.close();
  }

  @HostListener('document:click', ['$event.target'])
  onDocumentClick(target: EventTarget | null): void {
    if (this.open() && !this.host.nativeElement.contains(target as Node)) {
      this.close();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.close();
  }
}
