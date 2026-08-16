import { Component, signal } from '@angular/core';
import { LandingPageComponent } from './components/landing-page/landing-page';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [LandingPageComponent],
  template: `<app-landing-page></app-landing-page>`,
})
export class AppComponent {}
