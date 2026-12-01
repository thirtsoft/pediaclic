import { Component, HostListener, inject, signal, ViewChild } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AuthService } from '@features/auth/services/auth.service';
import { SideLayoutComponent } from '../side-layout-component/side-layout-component';

export interface ProfileMenuItem {
  id: string;
  label: string;
  description: string;
  icon: string;
  route?: string;
  danger?: boolean;
}

@Component({
  selector: 'app-main-layout-component',
  standalone: true,
  imports: [SideLayoutComponent, RouterOutlet],
  templateUrl: './main-layout-component.html',
  styleUrl: './main-layout-component.scss',
})
export class MainLayoutComponent {

  @ViewChild(SideLayoutComponent)
  private readonly sideLayout?: SideLayoutComponent;

  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  readonly doctorName = signal('Dr. Diallo');
  readonly doctorPhone = signal('+221 77 200 20 02');
  readonly doctorPhotoUrl = signal(
    'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=200&q=80'
  );
  readonly currentDate = signal('lundi 30 novembre 2026');
  readonly notificationCount = signal(3);
  readonly isProfileMenuOpen = signal(false);

  readonly profileMenuItems: ProfileMenuItem[] = [
    {
      id: 'profile',
      label: 'Profil',
      description: 'Voir mes informations',
      icon: 'user',
      route: '/settings',
    },
    {
      id: 'organization',
      label: 'Mon cabinet',
      description: 'Informations de la structure',
      icon: 'clinic',
      route: '/settings',
    },
    {
      id: 'email',
      label: 'Paramétrage email',
      description: "Configurer l'envoi des emails",
      icon: 'mail',
      route: '/settings',
    },
    {
      id: 'password',
      label: 'Modifier mot de passe',
      description: 'Changer votre mot de passe',
      icon: 'key',
      route: '/settings',
    },
    {
      id: 'logout',
      label: 'Déconnexion',
      description: "Quitter l'application",
      icon: 'logout',
      danger: true,
    },
  ];

  toggleSidebar(): void {
    this.sideLayout?.toggleMobileMenu();
  }

  toggleProfileMenu(event: MouseEvent): void {
    event.stopPropagation();
    this.isProfileMenuOpen.update((open) => !open);
  }

  closeProfileMenu(): void {
    this.isProfileMenuOpen.set(false);
  }

  onSelectMenuItem(item: ProfileMenuItem): void {
    this.isProfileMenuOpen.set(false);

    if (item.id === 'logout') {
      console.log('Déconnexion demandée');
      this.authService.logout();
      void this.router.navigate(['/auth/login']);
    }

    if (item.route) {
      void this.router.navigate([item.route]);
    }
  }

  @HostListener('document:click')
  onDocumentClick(): void {
    if (this.isProfileMenuOpen()) {
      this.isProfileMenuOpen.set(false);
    }
  }

  @HostListener('document:keydown.escape')
  onEscapeKey(): void {
    if (this.isProfileMenuOpen()) {
      this.isProfileMenuOpen.set(false);
    }
  }
}