import { Component, input } from '@angular/core';

@Component({
  selector: 'app-avatar',
  imports: [],
  templateUrl: './avatar.component.html',
  styleUrl: './avatar.component.css',
})
export class AvatarComponent {
  identificador = input.required<string>();

  tamanho = input<'pequeno' | 'medio' | 'grande'>('medio');

  nome = input<string>('');

  imagemUrl = input<string | null>(null);
}
