import { Component, ElementRef, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MenuCategory } from '../../models/menu.model';

@Component({
  selector: 'app-category-nav',
  imports: [CommonModule],
  templateUrl: './category-nav.component.html',
  styleUrl: './category-nav.component.scss'
})
export class CategoryNavComponent implements OnChanges {
  @Input() categories: MenuCategory[] = [];
  @Input() activeId: string = '';
  @Output() categorySelected = new EventEmitter<string>();

  @ViewChild('nav', { static: true }) private nav!: ElementRef<HTMLElement>;
  @ViewChild('track', { static: true }) private track!: ElementRef<HTMLElement>;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['activeId'] && !changes['activeId'].firstChange) {
      this.centerActiveButton();
    }
  }

  scrollToCategory(id: string): void {
    this.categorySelected.emit(id);
    const el = document.getElementById(id);
    if (el) {
      // Offset = alto real de la barra sticky (cambia entre móvil y escritorio)
      const offset = this.nav.nativeElement.offsetHeight;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }

  /** Mueve horizontalmente la barra para que el chip activo quede visible, sin tocar el scroll vertical de la página. */
  private centerActiveButton(): void {
    const track = this.track.nativeElement;
    // ngOnChanges corre antes de que el DOM actualice la clase --active, así que se busca por posición
    const index = this.categories.findIndex((c) => c.id === this.activeId);
    const btn = track.children[index] as HTMLElement | undefined;
    if (!btn) return;
    const left = btn.offsetLeft - (track.clientWidth - btn.offsetWidth) / 2;
    track.scrollTo({ left, behavior: 'smooth' });
  }
}
