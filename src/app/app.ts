import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AmbientSparks } from './layout/ambient-sparks/ambient-sparks';
import { SiteFooter } from './layout/site-footer/site-footer';
import { SiteHeader } from './layout/site-header/site-header';

@Component({
  imports: [RouterOutlet, AmbientSparks, SiteHeader, SiteFooter],
  selector: 'app-root',
  styleUrl: './app.scss',
  templateUrl: './app.html',
})
export class App {}
