import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonTitle,
  IonToggle,
  IonToolbar,
} from '@ionic/angular';
import { VocabularyService } from '../../services/vocabulary.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonButton,
    IonIcon,
    IonContent,
    IonList,
    IonItem,
    IonLabel,
    IonToggle,
  ],
  templateUrl: './settings.page.html',
  styleUrl: './settings.page.css',
})
export class SettingsPage {
  private readonly vocabService = inject(VocabularyService);

  readonly prefs = this.vocabService.preferencesSignal;
  readonly overallStats = this.vocabService.overallStats;

  readonly showResetConfirm = signal<boolean>(false);

  togglePref(key: 'prioritizeUnlearnedInSwipe' | 'shuffleSwipeDeck' | 'autoAdvanceQuiz', value: boolean): void {
    this.vocabService.updatePreferences({ [key]: value });
  }

  confirmReset(): void {
    this.showResetConfirm.set(true);
  }

  cancelReset(): void {
    this.showResetConfirm.set(false);
  }

  executeReset(): void {
    this.vocabService.resetAllProgress();
    this.showResetConfirm.set(false);
  }
}
