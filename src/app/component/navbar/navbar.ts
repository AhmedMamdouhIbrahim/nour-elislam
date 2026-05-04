import { Component, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  isMenuOpen = signal(false);

  navLinks = [
    { path: '/home',    label: 'الرئيسية',   icon: '🏠' },
    { path: '/azkar',   label: 'الأذكار',    icon: '📿' },
    { path: '/quran',   label: 'القرآن',     icon: '📖' },
    { path: '/salaty',  label: 'صلاتي',      icon: '🕌' },
    { path: '/tasbih',  label: 'المسبحة',    icon: '🔵' },
    { path: '/tracker', label: 'ورد اليوم',  icon: '✅' },
    { path: '/qibla',   label: 'القبلة',     icon: '🧭' },
  ];

  toggleMenu() {
    this.isMenuOpen.update(v => !v);
  }
}
