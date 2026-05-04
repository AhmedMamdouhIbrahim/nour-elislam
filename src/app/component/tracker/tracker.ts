import { Component, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

interface TrackerItem {
  id: string;
  label: string;
  icon: string;
  done: boolean;
}

const ITEMS_DEF: Omit<TrackerItem, 'done'>[] = [
  { id: 'sabah',    label: 'أذكار الصباح',          icon: '🌅' },
  { id: 'masaa',    label: 'أذكار المساء',           icon: '🌙' },
  { id: 'fajr',     label: 'صلاة الفجر',             icon: '🕌' },
  { id: 'duhr',     label: 'صلاة الظهر',             icon: '🕌' },
  { id: 'asr',      label: 'صلاة العصر',             icon: '🕌' },
  { id: 'maghrib',  label: 'صلاة المغرب',            icon: '🕌' },
  { id: 'isha',     label: 'صلاة العشاء',            icon: '🕌' },
  { id: 'quran',    label: 'قراءة القرآن',            icon: '📖' },
  { id: 'tasbih',   label: 'التسبيح ١٠٠ مرة',        icon: '📿' },
  { id: 'istighfar',label: 'الاستغفار',              icon: '🤲' },
];

const STORAGE_KEY = 'daily_tracker';

@Component({
  selector: 'app-tracker',
  imports: [CommonModule],
  templateUrl: './tracker.html',
})
export class Tracker implements OnInit {
  items = signal<TrackerItem[]>([]);

  completed = computed(() => this.items().filter(i => i.done).length);
  total     = computed(() => this.items().length);
  progress  = computed(() => Math.round((this.completed() / this.total()) * 100));

  ngOnInit() {
    this.load();
  }

  toggle(id: string) {
    this.items.update(list =>
      list.map(i => i.id === id ? { ...i, done: !i.done } : i)
    );
    this.save();
  }

  resetAll() {
    this.items.update(list => list.map(i => ({ ...i, done: false })));
    this.save();
  }

  private todayKey(): string {
    return new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  }

  private load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    const saved = raw ? JSON.parse(raw) : null;
    const today = this.todayKey();

    // reset if saved date is not today
    const doneIds: string[] = (saved?.date === today) ? (saved.done ?? []) : [];

    this.items.set(ITEMS_DEF.map(d => ({ ...d, done: doneIds.includes(d.id) })));
  }

  private save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      date: this.todayKey(),
      done: this.items().filter(i => i.done).map(i => i.id),
    }));
  }
}
