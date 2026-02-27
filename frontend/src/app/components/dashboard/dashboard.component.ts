import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TabMenuModule } from 'primeng/tabmenu';
import { MenuItem } from 'primeng/api';

@Component({
    selector: 'app-dashboard',
    standalone: true,
    imports: [CommonModule, RouterModule, TabMenuModule],
    template: `
    <div class="layout-wrapper">
      <div class="header shadow-2 mb-4 p-4 border-round surface-card flex align-items-center">
        <i class="pi pi-book text-4xl mr-3 text-primary"></i>
        <h1 class="m-0 text-3xl font-bold">Library Management Dashboard</h1>
      </div>
      
      <p-tabMenu [model]="items" [activeItem]="activeItem" styleClass="mb-4"></p-tabMenu>
      
      <div class="content shadow-1 p-4 surface-card border-round fadein animation-duration-500">
        <router-outlet></router-outlet>
      </div>
    </div>
  `,
    styles: [`
    .layout-wrapper {
      max-width: 1200px;
      margin: 0 auto;
    }
    .header {
        background: linear-gradient(135deg, var(--primary-color) 0%, var(--primary-700) 100%);
        color: white;
    }
    .header i {
        color: white !important;
    }
  `]
})
export class DashboardComponent {
    items: MenuItem[] = [
        { label: 'Book Categories', icon: 'pi pi-fw pi-th-large', routerLink: ['categories'] },
        { label: 'Manage Books', icon: 'pi pi-fw pi-book', routerLink: ['books'] }
    ];

    activeItem: MenuItem = this.items[0];
}
