import { Component } from '@angular/core';
import { BotaoComponent } from './shared/components/botao/botao.component';
import { AvatarComponent } from './shared/components/avatar/avatar.component';

@Component({
  selector: 'app-root',
  imports: [BotaoComponent, AvatarComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
