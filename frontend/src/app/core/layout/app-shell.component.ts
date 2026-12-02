import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ToastContainerComponent } from '../../shared/components/toast-container.component';

interface NavItem {
  label: string;
  route: string;
  icon: string;
  exact?: boolean;
  badge?: string;
}

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastContainerComponent],
  templateUrl: './app-shell.component.html',
  styleUrl: './app-shell.component.css',
})
export class AppShellComponent {
  readonly mobileNavOpen = signal(false);

  readonly overviewNav: NavItem[] = [
    { label: 'Dashboard', route: '/dashboard', icon: 'bi-speedometer2', exact: true },
  ];

  readonly masterDataNav: NavItem[] = [
    { label: 'Suppliers', route: '/suppliers', icon: 'bi-building' },
    { label: 'Products', route: '/products', icon: 'bi-box-seam' },
  ];

  readonly transactionNav: NavItem[] = [
    { label: 'Requisitions', route: '/requisitions', icon: 'bi-file-earmark-text', badge: 'M2' },
    { label: 'Quotations', route: '/quotations', icon: 'bi-receipt', badge: 'M2' },
    { label: 'Purchase Orders', route: '/purchase-orders', icon: 'bi-cart-check', badge: 'M2' },
  ];

  toggleMobileNav(): void {
    this.mobileNavOpen.update((open) => !open);
  }

  closeMobileNav(): void {
    this.mobileNavOpen.set(false);
  }
}
