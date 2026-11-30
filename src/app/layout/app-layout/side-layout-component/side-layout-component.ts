import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { NavItem } from '@core/shared/nav-item';

@Component({
  selector: 'app-side-layout-component',
  standalone: true,
  imports: [],
  templateUrl: './side-layout-component.html',
  styleUrl: './side-layout-component.scss',
})
export class SideLayoutComponent {


  readonly isMobileMenuOpen = signal(false);
  readonly activeNav = signal('medecin-dashboard');
  readonly doctorPhotoUrl = signal('https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=200&q=80');

  readonly navItems: NavItem[] = [
    { id: 'medecin', label: 'Tableau de bord', icon: 'dashboard' },
    /*     { id: 'cabinet-dashboard', label: 'Tableau de bord2', icon: 'dashboard' }, */
    { id: 'patient', label: 'Patients', icon: 'patients' },
    { id: 'appointments', label: 'Rendez-vous', icon: 'appointments' },
    { id: 'consultations', label: 'Consultations', icon: 'consultations' },
    { id: 'prescriptions', label: 'Ordonnances', icon: 'prescriptions' },
    { id: 'vaccinations', label: 'Vaccinations', icon: 'vaccinations' },
    { id: 'growth', label: 'Suivi croissance', icon: 'growth' },
    { id: 'billing', label: 'Facturation', icon: 'billing' },
    { id: 'reports', label: 'Rapports', icon: 'reports' },
    { id: 'settings', label: 'Paramètres', icon: 'settings' }
  ];

  private readonly router = inject(Router);


  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update((value) => !value);
  }

  selectNav(id: string): void {
    this.activeNav.set(id);
    this.isMobileMenuOpen.set(false);

    this.router.navigate(['/', id]).then(
      success => console.log('Navigation vers', id, success),
      error => console.error('Erreur de navigation vers', id, error)
    );
  }
}

