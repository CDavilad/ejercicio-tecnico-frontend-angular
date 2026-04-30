import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './shared/components/header/header.component';
import { ErrorToastComponent } from './shared/components/error-toast/error-toast.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent, ErrorToastComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {}
