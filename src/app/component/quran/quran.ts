import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SURAHS, Surah } from '../../data/quran.data';

@Component({
  selector: 'app-quran',
  imports: [CommonModule, FormsModule],
  templateUrl: './quran.html',
  styleUrl: './quran.css',
})
export class Quran {
  allSurahs: Surah[] = SURAHS;
  searchQuery = signal('');
  filterType = signal<'الكل' | 'مكية' | 'مدنية'>('الكل');
  selectedSurah = signal<Surah | null>(null);

  filtered = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const type = this.filterType();
    return this.allSurahs.filter(s => {
      const matchSearch = !q || s.name.includes(q) || s.nameEn.toLowerCase().includes(q) || String(s.number).includes(q);
      const matchType = type === 'الكل' || s.type === type;
      return matchSearch && matchType;
    });
  });

  openSurah(surah: Surah) {
    this.selectedSurah.set(surah);
  }

  closeSurah() {
    this.selectedSurah.set(null);
  }

  // URL for quran.com surah page
  surahUrl(number: number): string {
    return `https://quran.com/${number}`;
  }
}
