import { Component } from '@angular/core';
import { IonApp, IonRouterOutlet } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  arrowBackOutline,
  arrowForwardOutline,
  bookOutline,
  checkmarkCircleOutline,
  chevronForwardOutline,
  closeCircleOutline,
  codeSlashOutline,
  constructOutline,
  cubeOutline,
  documentTextOutline,
  eyeOutline,
  flameOutline,
  flashOutline,
  globeOutline,
  helpCircleOutline,
  layersOutline,
  lockClosedOutline,
  peopleOutline,
  refreshOutline,
  searchOutline,
  serverOutline,
  settingsOutline,
  shieldCheckmarkOutline,
  sparklesOutline,
  swapHorizontalOutline,
  terminalOutline,
  trashOutline,
  trophyOutline,
} from 'ionicons/icons';

@Component({
  imports: [IonApp, IonRouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  constructor() {
    addIcons({
      'arrow-back-outline': arrowBackOutline,
      'arrow-forward-outline': arrowForwardOutline,
      'book-outline': bookOutline,
      'checkmark-circle-outline': checkmarkCircleOutline,
      'chevron-forward-outline': chevronForwardOutline,
      'close-circle-outline': closeCircleOutline,
      'code-slash-outline': codeSlashOutline,
      'construct-outline': constructOutline,
      'cube-outline': cubeOutline,
      'document-text-outline': documentTextOutline,
      'eye-outline': eyeOutline,
      'flame-outline': flameOutline,
      'flash-outline': flashOutline,
      'globe-outline': globeOutline,
      'help-circle-outline': helpCircleOutline,
      'layers-outline': layersOutline,
      'lock-closed-outline': lockClosedOutline,
      'people-outline': peopleOutline,
      'refresh-outline': refreshOutline,
      'search-outline': searchOutline,
      'server-outline': serverOutline,
      'settings-outline': settingsOutline,
      'shield-checkmark-outline': shieldCheckmarkOutline,
      'sparkles-outline': sparklesOutline,
      'swap-horizontal-outline': swapHorizontalOutline,
      'terminal-outline': terminalOutline,
      'trash-outline': trashOutline,
      'trophy-outline': trophyOutline,
    });
  }
}

