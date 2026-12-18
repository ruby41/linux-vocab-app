import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonCol,
  IonContent,
  IonGrid,
  IonHeader,
  IonIcon,
  IonProgressBar,
  IonRow,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { Category, CategoryStats } from '../../models/vocab.model';
import { VocabularyService } from '../../services/vocabulary.service';

interface CategoryCardView {
  category: Category;
  stats: CategoryStats;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton,
    IonIcon,
    IonContent,
    IonGrid,
    IonRow,
    IonCol,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonProgressBar,
  ],
  templateUrl: './dashboard.page.html',
  styleUrl: './dashboard.page.css',
})
export class DashboardPage {
  private readonly vocabService = inject(VocabularyService);

  readonly overallStats = this.vocabService.overallStats;
  readonly categoryStats = this.vocabService.categoryStats;
  readonly categories = this.vocabService.categories;

  readonly categoryCards = computed<CategoryCardView[]>(() => {
    const statsMap = this.categoryStats();
    return this.categories.map((category) => ({
      category,
      stats: statsMap[category.id] ?? {
        total: 0,
        memorized: 0,
        learning: 0,
        newCount: 0,
        remaining: 0,
        percent: 0,
      },
    }));
  });
}

