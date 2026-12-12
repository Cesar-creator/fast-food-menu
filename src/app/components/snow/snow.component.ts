import { Component, ElementRef, NgZone, OnDestroy, OnInit, ViewChild } from '@angular/core';

interface Flake {
  x: number;
  y: number;
  r: number;      // radio
  speed: number;  // velocidad de caída (px/frame a 60fps)
  drift: number;  // amplitud del vaivén horizontal
  phase: number;  // fase del vaivén
  alpha: number;
}

/**
 * Nieve decorativa de temporada. Canvas a pantalla completa, sin interacción
 * (pointer-events: none). Para quitarla basta con eliminar <app-snow> de app.component.html.
 */
@Component({
  selector: 'app-snow',
  template: `<canvas #canvas aria-hidden="true"></canvas>`,
  styleUrl: './snow.component.scss',
})
export class SnowComponent implements OnInit, OnDestroy {
  @ViewChild('canvas', { static: true }) private canvasRef!: ElementRef<HTMLCanvasElement>;

  private ctx!: CanvasRenderingContext2D;
  private flakes: Flake[] = [];
  private width = 0;
  private height = 0;
  private rafId = 0;
  private lastTime = 0;
  private reducedMotion?: MediaQueryList;

  constructor(private zone: NgZone) {}

  ngOnInit(): void {
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    // Quien pide menos movimiento en su sistema no ve la nieve
    if (this.reducedMotion.matches) return;

    this.ctx = this.canvasRef.nativeElement.getContext('2d')!;
    this.resize();
    window.addEventListener('resize', this.onResize);

    // Fuera de la zona de Angular: 60 frames/s sin disparar detección de cambios
    this.zone.runOutsideAngular(() => {
      this.rafId = requestAnimationFrame(this.tick);
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
  }

  private onResize = (): void => this.resize();

  private resize(): void {
    const canvas = this.canvasRef.nativeElement;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    canvas.width = this.width * dpr;
    canvas.height = this.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Densidad según el ancho: ~45 copos en móvil, hasta 110 en escritorio
    const target = Math.round(Math.min(110, Math.max(45, this.width / 14)));
    while (this.flakes.length < target) this.flakes.push(this.createFlake(true));
    this.flakes.length = Math.min(this.flakes.length, target);
  }

  private createFlake(randomY: boolean): Flake {
    const r = 1 + Math.random() * 2.6;
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * this.height : -r * 2,
      r,
      // Los copos grandes (más "cercanos") caen más rápido
      speed: 0.35 + r * 0.32 + Math.random() * 0.3,
      drift: 8 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.45 + Math.random() * 0.5,
    };
  }

  private tick = (time: number): void => {
    // Delta normalizado a 60fps para que la velocidad no dependa del refresco del monitor
    const dt = this.lastTime ? Math.min((time - this.lastTime) / 16.667, 3) : 1;
    this.lastTime = time;

    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    for (const f of this.flakes) {
      f.y += f.speed * dt;
      f.phase += 0.012 * dt;
      const x = f.x + Math.sin(f.phase) * f.drift;

      if (f.y - f.r > this.height) {
        Object.assign(f, this.createFlake(false));
        continue;
      }

      ctx.beginPath();
      ctx.fillStyle = `rgba(255, 255, 255, ${f.alpha})`;
      ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    this.rafId = requestAnimationFrame(this.tick);
  };
}
