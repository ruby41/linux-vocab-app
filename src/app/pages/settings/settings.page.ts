import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  AlertController,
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
  ToastController,
} from '@ionic/angular';
import { VocabularyService } from '../../services/vocabulary.service';

type ResetScope = 'memorized' | 'learning' | 'all';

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
  private readonly alertController = inject(AlertController);
  private readonly toastController = inject(ToastController);

  readonly prefs = this.vocabService.preferencesSignal;
  readonly overallStats = this.vocabService.overallStats;

  togglePref(key: 'prioritizeUnlearnedInSwipe' | 'shuffleSwipeDeck' | 'autoAdvanceQuiz', value: boolean): void {
    this.vocabService.updatePreferences({ [key]: value });
  }

  async confirmReset(scope: ResetScope): Promise<void> {
    const stats = this.overallStats();
    const group =
      scope === 'memorized'
        ? 'Öğrenilenler'
        : scope === 'learning'
          ? 'Tekrar edilecekler'
          : 'Tüm ilerleme';
    const count =
      scope === 'memorized'
        ? stats.memorized
        : scope === 'learning'
          ? stats.learning
          : stats.memorized + stats.learning;
    const alert = await this.alertController.create({
      header: 'Emin misiniz?',
      message: `${group} grubundaki ${count} kelimenin öğrenme durumu sıfırlanacak. Bu işlem geri alınamaz.`,
      buttons: [
        { text: 'İptal', role: 'cancel' },
        { text: 'Evet, Sıfırla', role: 'destructive' },
      ],
    });

    await alert.present();
    const { role } = await alert.onDidDismiss();
    if (role !== 'destructive') return;

    if (scope === 'all') {
      this.vocabService.resetAllProgress();
    } else {
      this.vocabService.resetProgressByStatus(scope);
    }

    const toast = await this.toastController.create({
      message: `${group} sıfırlandı.`,
      duration: 2000,
      position: 'bottom',
      color: 'primary',
    });
    await toast.present();
  }
}
