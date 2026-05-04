import { Component, signal, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

export interface Prayer {
  name: string;
  nameAr: string;
  icon: string;
  time: string;
  totalMinutes: number;
}

interface TimingsResponse {
  data: {
    timings: Record<string, string>;
    date: {
      readable: string;
      hijri: { date: string; month: { ar: string }; year: string; day: string };
    };
    meta: { timezone: string; method: { name: string } };
  };
}

@Component({
  selector: 'app-salaty',
  imports: [CommonModule],
  templateUrl: './salaty.html',
  styleUrl: './salaty.css',
})
export class Salaty implements OnInit {
  prayers        = signal<Prayer[]>([]);
  loading        = signal(true);
  error          = signal<string | null>(null);
  cityName       = signal('');
  hijriDate      = signal('');
  gregorianDate  = signal('');
  timezone       = signal('');
  nextPrayer     = signal<string | null>(null);
  currentTime    = signal('');
  notifStatus    = signal<'default' | 'granted' | 'denied'>('default');

  private notifScheduled = new Set<string>();

  private prayerKeys = [
    { key: 'Fajr',    nameAr: 'الفجر',   icon: '🌄' },
    { key: 'Sunrise', nameAr: 'الشروق',  icon: '🌅' },
    { key: 'Dhuhr',   nameAr: 'الظهر',   icon: '☀️'  },
    { key: 'Asr',     nameAr: 'العصر',   icon: '🌤️'  },
    { key: 'Maghrib', nameAr: 'المغرب',  icon: '🌇'  },
    { key: 'Isha',    nameAr: 'العشاء',  icon: '🌙'  },
  ];

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.startClock();
    this.getLocation();
    if ('Notification' in window) {
      this.notifStatus.set(Notification.permission as any);
    }
  }

  async requestNotifications() {
    if (!('Notification' in window)) return;
    const result = await Notification.requestPermission();
    this.notifStatus.set(result as any);
    if (result === 'granted') this.scheduleNotifications();
  }

  private scheduleNotifications() {
    const list = this.prayers();
    if (!list.length || this.notifStatus() !== 'granted') return;

    const now = new Date();
    const ALERT_BEFORE = 5; // minutes before prayer

    for (const p of list) {
      if (p.name === 'Sunrise') continue;
      const key = `${p.name}-${now.toDateString()}`;
      if (this.notifScheduled.has(key)) continue;

      const prayerTime = new Date();
      prayerTime.setHours(Math.floor(p.totalMinutes / 60), p.totalMinutes % 60, 0, 0);
      const alertTime = new Date(prayerTime.getTime() - ALERT_BEFORE * 60 * 1000);
      const delay = alertTime.getTime() - now.getTime();

      if (delay > 0) {
        this.notifScheduled.add(key);
        setTimeout(() => {
          new Notification(`🕌 ${p.nameAr} بعد ${ALERT_BEFORE} دقائق`, {
            body: `حان وقت ${p.nameAr} — ${p.time}`,
            icon: '/favicon.ico',
          });
        }, delay);
      }
    }
  }

  private startClock() {
    const tick = () => {
      const now = new Date();
      this.currentTime.set(now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      this.updateNextPrayer();
    };
    tick();
    setInterval(tick, 1000);
  }

  private getLocation() {
    if (!navigator.geolocation) { this.fetchByCity('Cairo', 'القاهرة'); return; }
    navigator.geolocation.getCurrentPosition(
      pos => this.fetchByCoords(pos.coords.latitude, pos.coords.longitude),
      ()   => this.fetchByCity('Cairo', 'القاهرة')
    );
  }

  private fetchByCoords(lat: number, lng: number) {
    const today = new Date();
    const d = today.getDate(), m = today.getMonth() + 1, y = today.getFullYear();
    const url = `https://api.aladhan.com/v1/timings/${d}-${m}-${y}?latitude=${lat}&longitude=${lng}&method=5`;
    this.http.get<TimingsResponse>(url).subscribe({
      next: res => this.handleResponse(res),
      error: ()  => this.error.set('تعذّر جلب المواقيت، تحقق من الاتصال بالإنترنت.'),
    });
    this.http.get<any>(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`).subscribe({
      next: geo => this.cityName.set(geo?.address?.city || geo?.address?.town || geo?.address?.state || ''),
    });
  }

  private fetchByCity(city: string, cityAr: string) {
    const today = new Date();
    const d = today.getDate(), m = today.getMonth() + 1, y = today.getFullYear();
    const url = `https://api.aladhan.com/v1/timingsByCity/${d}-${m}-${y}?city=${city}&country=EG&method=5`;
    this.cityName.set(cityAr);
    this.http.get<TimingsResponse>(url).subscribe({
      next: res => this.handleResponse(res),
      error: ()  => this.error.set('تعذّر جلب المواقيت، تحقق من الاتصال بالإنترنت.'),
    });
  }

  private handleResponse(res: TimingsResponse) {
    const t = res.data.timings;
    const h = res.data.date.hijri;
    this.hijriDate.set(`${h.day} ${h.month.ar} ${h.year} هـ`);
    this.gregorianDate.set(res.data.date.readable);
    this.timezone.set(res.data.meta.timezone);
    this.prayers.set(
      this.prayerKeys.map(p => {
        const raw = t[p.key] ?? '00:00';
        const [hh, mm] = raw.split(':').map(Number);
        return { name: p.key, nameAr: p.nameAr, icon: p.icon, time: this.formatTime(raw), totalMinutes: hh * 60 + mm };
      })
    );
    this.loading.set(false);
    this.updateNextPrayer();
    this.scheduleNotifications();
  }

  private formatTime(raw: string): string {
    if (!raw) return '--:--';
    const [h, m] = raw.split(':').map(Number);
    const d = new Date(); d.setHours(h, m, 0);
    return d.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });
  }

  private updateNextPrayer() {
    const list = this.prayers();
    if (!list.length) return;
    const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
    const next = list.find(p => p.name !== 'Sunrise' && p.totalMinutes > nowMin);
    this.nextPrayer.set(next ? next.name : 'Fajr');
  }

  isNext(name: string): boolean { return this.nextPrayer() === name; }

  retry() {
    this.loading.set(true);
    this.error.set(null);
    this.prayers.set([]);
    this.getLocation();
  }
}
