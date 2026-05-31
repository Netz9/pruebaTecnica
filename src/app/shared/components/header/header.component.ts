import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageSelectorComponent } from '../../../features/dashboard/components/language-selector/language-selector.component';
import { SearchHistoryComponent } from '../../../features/dashboard/components/search-history/search-history.component';

// Header fijo con la marca, el historial de búsquedas y el selector de idioma.
@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    RouterLink,
    LucideAngularModule,
    TranslateModule,
    SearchHistoryComponent,
    LanguageSelectorComponent,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {}
