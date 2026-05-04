import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'home',    loadComponent: () => import('./component/home/home').then(m => m.Home) },
  { path: 'azkar',   loadComponent: () => import('./component/azkar/azkar').then(m => m.Azkar) },
  { path: 'quran',   loadComponent: () => import('./component/quran/quran').then(m => m.Quran) },
  { path: 'salaty',  loadComponent: () => import('./component/salaty/salaty').then(m => m.Salaty) },
  { path: 'tasbih',  loadComponent: () => import('./component/tasbih/tasbih').then(m => m.Tasbih) },
  { path: 'tracker', loadComponent: () => import('./component/tracker/tracker').then(m => m.Tracker) },
  { path: 'qibla',   loadComponent: () => import('./component/qibla/qibla').then(m => m.Qibla) },
];
