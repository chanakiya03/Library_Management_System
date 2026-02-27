import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
    selector: 'app-root',
    standalone: true,
    imports: [RouterOutlet],
    template: `
    <div class="main-container">
      <router-outlet></router-outlet>
    </div>
  `,
    styles: [`
    .main-container {
      padding: 2rem;
      font-family: 'Inter', sans-serif;
    }
  `]
})
export class AppComponent {
    title = 'Library Management System';
}
