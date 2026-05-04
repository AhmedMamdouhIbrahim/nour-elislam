import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AZKAR_DATA, AzkarCategory } from '../../data/azkar.data';

@Component({
  selector: 'app-azkar',
  imports: [CommonModule],
  templateUrl: './azkar.html',
  styleUrl: './azkar.css',
})
export class Azkar {
  categories: AzkarCategory[] = AZKAR_DATA;
  selectedCategory = signal<string | null>(null);

  // counters[categoryId][zikrIndex] = current count
  counters: Record<string, number[]> = {};

  constructor() {
    // initialise all counters to 0
    for (const cat of AZKAR_DATA) {
      this.counters[cat.id] = cat.azkar.map(() => 0);
    }
  }

  selectCategory(id: string) {
    this.selectedCategory.update(current => (current === id ? null : id));
  }

  getSelected(): AzkarCategory | null {
    return this.categories.find(c => c.id === this.selectedCategory()) ?? null;
  }

  increment(catId: string, index: number, max: number) {
    const current = this.counters[catId][index];
    if (current < max) {
      this.counters[catId][index] = current + 1;
    }
  }

  reset(catId: string, index: number) {
    this.counters[catId][index] = 0;
  }

  isDone(catId: string, index: number, max: number): boolean {
    return this.counters[catId][index] >= max;
  }

  progress(catId: string, index: number, max: number): number {
    return Math.round((this.counters[catId][index] / max) * 100);
  }

  repeat(n: number): number[] {
    return Array.from({ length: n });
  }
}
