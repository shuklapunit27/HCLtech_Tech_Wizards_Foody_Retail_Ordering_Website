import { Component, inject } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { NavbarComponent }   from './core/navbar.component';
import { SidebarComponent }  from './core/sidebar.component';
import { CommonModule }      from '@angular/common';
import { filter } from 'rxjs';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, SidebarComponent, CommonModule],
  template: `
    <div class="d-flex flex-column vh-100 overflow-hidden">

      <!-- Navbar hidden on login pages -->
      <app-navbar *ngIf="showChrome"></app-navbar>

      <div class="d-flex flex-grow-1 overflow-hidden"
           [style.margin-top]="showChrome ? '70px' : '0'">

        <!--
          Sidebar ONLY on the customer catalog page (/).
          NOT shown on /admin, /checkout, /order-history, /login.
        -->
        <app-sidebar *ngIf="showSidebar"></app-sidebar>

        <main class="flex-grow-1 overflow-auto" style="background-color:#ffffff;">
          <router-outlet></router-outlet>
        </main>
      </div>
    </div>
  `
})
export class AppComponent {
  router = inject(Router);
  currentUrl = '/';

  constructor() {
    // Seed from initial URL (handles hard refresh)
    this.currentUrl = this.router.url;

    // Track every subsequent navigation
    this.router.events.pipe(
      filter(e => e instanceof NavigationEnd)
    ).subscribe((e: any) => {
      this.currentUrl = e.urlAfterRedirects ?? e.url;
    });
  }

  /** Show navbar on every page EXCEPT /login and /auth */
  get showChrome(): boolean {
    return !this.currentUrl.startsWith('/login') &&
           !this.currentUrl.startsWith('/auth');
  }

  /**
   * Sidebar only on the catalog root.
   * Explicitly excluded: /admin, /checkout, /order-history, /history, /login, /auth
   */
  get showSidebar(): boolean {
    const url = this.currentUrl.split('?')[0]; // strip query params
    return url === '/' || url === '';
  }
}
