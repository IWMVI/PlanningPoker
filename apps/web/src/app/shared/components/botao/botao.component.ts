import {Component, input} from '@angular/core';

@Component({
  selector: 'app-botao',
  imports: [],
  templateUrl: './botao.component.html',
  styleUrl: './botao.component.css',
})
export class BotaoComponent {
  variante = input<'principal' | 'secundario' | 'texto'>('principal');

  desabilitado = input(false);
  carregando = input(false);
}
