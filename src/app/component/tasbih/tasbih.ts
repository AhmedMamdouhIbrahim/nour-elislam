import { Component, signal, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

const PRESETS = [
  { label: 'سبحان الله',          count: 33  },
  { label: 'الحمد لله',           count: 33  },
  { label: 'الله أكبر',           count: 33  },
  { label: 'لا إله إلا الله',     count: 100 },
  { label: 'أستغفر الله',         count: 100 },
  { label: 'الصلاة على النبي ﷺ', count: 100 },
];

const STORAGE_KEY = 'tasbih_state';

@Component({
  selector: 'app-tasbih',
  imports: [CommonModule, FormsModule],
  templateUrl: './tasbih.html',
})
export class Tasbih implements OnInit {
  presets = PRESETS;
  selectedPreset = signal(0);
  count        = signal(0);
  target       = signal(33);
  label        = signal(PRESETS[0].label);
  totalSessions = signal(0);
  vibrate      = signal(true);
  justCompleted = signal(false);

  ngOnInit() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const s = JSON.parse(saved);
      this.count.set(s.count ?? 0);
      this.totalSessions.set(s.totalSessions ?? 0);
      this.selectedPreset.set(s.preset ?? 0);
      this.applyPreset(s.preset ?? 0, false);
    }
  }

  @HostListener('document:keydown.space', ['$event'])
  onSpace(e: Event) {
    const ke = e as KeyboardEvent;
    if ((ke.target as HTMLElement).tagName !== 'INPUT') {
      ke.preventDefault();
      this.tap();
    }
  }

  tap() {
    if (this.count() >= this.target()) return;
    this.count.update(v => v + 1);
    this.doVibrate(10);

    if (this.count() >= this.target()) {
      this.justCompleted.set(true);
      this.totalSessions.update(v => v + 1);
      this.doVibrate(200);
      setTimeout(() => this.justCompleted.set(false), 1200);
    }
    this.save();
  }

  reset() {
    this.count.set(0);
    this.justCompleted.set(false);
    this.save();
  }

  applyPreset(index: number, save = true) {
    const p = PRESETS[index];
    this.selectedPreset.set(index);
    this.target.set(p.count);
    this.label.set(p.label);
    this.count.set(0);
    this.justCompleted.set(false);
    if (save) this.save();
  }

  progress(): number {
    return Math.min((this.count() / this.target()) * 100, 100);
  }

  circumference = 2 * Math.PI * 90; // r=90

  strokeDashoffset(): number {
    return this.circumference * (1 - this.progress() / 100);
  }

  private doVibrate(ms: number) {
    if (this.vibrate() && navigator.vibrate) navigator.vibrate(ms);
  }

  private save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      count: this.count(),
      totalSessions: this.totalSessions(),
      preset: this.selectedPreset(),
    }));
  }
}
