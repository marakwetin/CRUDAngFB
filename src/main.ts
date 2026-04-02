import { bootstrapApplication } from '@angular/platform-browser';

import { appConfig } from './app/app.config';
import { AppComponent } from './app/app.component';
import { loadFirebaseConfig } from './app/core/firebase/firebase-runtime-config';

async function bootstrap(): Promise<void> {
  await loadFirebaseConfig();
  await bootstrapApplication(AppComponent, appConfig);
}

void bootstrap().catch(err => console.error(err));
