import { Component, computed, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonSearchbar,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { CategoryId, Word } from '../../models/vocab.model';
import { VocabularyService } from '../../services/vocabulary.service';

@Component({
  selector: 'app-category-detail',
  standalone: true,
  imports: [
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonButton,
    IonContent,
    IonIcon,
    IonSearchbar,
  ],
  templateUrl: './category-detail.page.html',
  styleUrl: './category-detail.page.css',
})
export class CategoryDetailPage {
  readonly id = input.required<string>();

  private readonly vocabService = inject(VocabularyService);
  private readonly router = inject(Router);

  readonly categoryId = computed<CategoryId>(() => this.id() as CategoryId);
  readonly category = computed(() => this.vocabService.getCategory(this.categoryId()));

  readonly allCategoryWords = computed<Word[]>(() =>
    this.vocabService.getWordsByCategory(this.categoryId())
  );

  readonly categoryStats = computed(() => this.vocabService.categoryStats()[this.categoryId()]);

  // View state: 'swipe' | 'list'
  readonly activeTab = signal<'swipe' | 'list'>('swipe');
  readonly searchQuery = signal<string>('');

  // Swipe Deck state
  readonly deckIndex = signal<number>(0);
  readonly isFlipped = signal<boolean>(false);
  readonly unlearnedInRound = signal<Word[]>([]);
  readonly roundCompleted = signal<boolean>(false);

  // Touch gesture tracking for swipe
  private touchStartX = 0;
  private touchStartY = 0;
  readonly swipeDeltaX = signal<number>(0);
  readonly swipeDirection = signal<'left' | 'right' | null>(null);

  readonly currentWord = computed<Word | null>(() => {
    const words = this.allCategoryWords();
    const idx = this.deckIndex();
    return words[idx] ?? null;
  });

  readonly filteredWords = computed<Word[]>(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const words = this.allCategoryWords();
    if (!query) return words;
    return words.filter(
      (w) =>
        w.term.toLowerCase().includes(query) ||
        w.translation.toLowerCase().includes(query) ||
        w.relatedCommand.toLowerCase().includes(query) ||
        w.manDefinition.toLowerCase().includes(query)
    );
  });

  onTabChange(tab: 'swipe' | 'list'): void {
    this.activeTab.set(tab);
  }

  toggleFlip(): void {
    this.isFlipped.update((v) => !v);
  }

  swipeRight(): void {
    this.handleSwipeDecision('memorized');
  }

  swipeLeft(): void {
    this.handleSwipeDecision('learning');
  }

  handleSwipeDecision(newStatus: 'memorized' | 'learning'): void {
    const word = this.currentWord();
    if (!word) return;

    this.vocabService.updateWordStatus(word.id, newStatus);

    if (newStatus === 'learning') {
      this.unlearnedInRound.update((list) => [...list, word]);
    }

    this.isFlipped.set(false);
    this.swipeDeltaX.set(0);
    this.swipeDirection.set(null);

    const nextIdx = this.deckIndex() + 1;
    if (nextIdx < this.allCategoryWords().length) {
      this.deckIndex.set(nextIdx);
    } else {
      this.roundCompleted.set(true);
    }
  }

  restartDeck(): void {
    this.deckIndex.set(0);
    this.isFlipped.set(false);
    this.unlearnedInRound.set([]);
    this.roundCompleted.set(false);
  }

  startQuizFromCategory(): void {
    this.router.navigate(['/quiz', this.categoryId()], {
      queryParams: { mode: 'all' },
    });
  }

  startQuizFromUnlearned(): void {
    this.router.navigate(['/quiz', this.categoryId()], {
      queryParams: { mode: 'unlearned' },
    });
  }

  // Touch handlers for card swipe gesture
  onTouchStart(event: TouchEvent): void {
    this.touchStartX = event.touches[0].clientX;
    this.touchStartY = event.touches[0].clientY;
  }

  onTouchMove(event: TouchEvent): void {
    const currentX = event.touches[0].clientX;
    const currentY = event.touches[0].clientY;
    const deltaX = currentX - this.touchStartX;
    const deltaY = currentY - this.touchStartY;

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      this.swipeDeltaX.set(deltaX);
      if (deltaX > 40) {
        this.swipeDirection.set('right');
      } else if (deltaX < -40) {
        this.swipeDirection.set('left');
      } else {
        this.swipeDirection.set(null);
      }
    }
  }

  onTouchEnd(event: TouchEvent): void {
    const delta = this.swipeDeltaX();
    if (delta > 100) {
      event.preventDefault();
      this.swipeRight();
    } else if (delta < -100) {
      event.preventDefault();
      this.swipeLeft();
    } else {
      this.swipeDeltaX.set(0);
      this.swipeDirection.set(null);
    }
  }
}
