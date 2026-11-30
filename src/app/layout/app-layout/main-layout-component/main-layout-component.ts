import { Component, signal, ViewChild } from '@angular/core';
import { SideLayoutComponent } from '../side-layout-component/side-layout-component';
import { RouterOutlet } from '@angular/router';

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

  readonly doctorName = signal('Dr. Diallo');
  readonly doctorPhotoUrl = signal('https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=200&q=80');
  readonly currentDate = signal('Mercredi 19 Novembre 2026');
  readonly notificationCount = signal(3);

  toggleSidebar(): void {
    this.sideLayout?.toggleMobileMenu();
  }
}
