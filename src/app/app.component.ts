import { Component } from '@angular/core';
import { MenuComponent } from './components/menu/menu.component';
import { SnowComponent } from './components/snow/snow.component';

@Component({
  selector: 'app-root',
  imports: [MenuComponent, SnowComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {}
