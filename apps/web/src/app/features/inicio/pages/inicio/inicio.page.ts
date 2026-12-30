import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Spade, Moon, Sun } from 'lucide-angular';
import { BotaoComponent } from '../../../../shared/components/botao/botao.component';
import { CartaoComponent } from '../../../../shared/components/cartao/cartao.component';
import { SalaService } from '../../../../core/services/sala.service';
import { TemaService } from '../../../../core/services/tema.service';

@Component({
  selector: 'app-inicio-page',
  imports: [FormsModule, BotaoComponent, CartaoComponent, LucideAngularModule],
  templateUrl: './inicio.page.html',
  styleUrl: './inicio.page.css',
})
export class InicioPage {
  readonly Spade = Spade;
  readonly Moon = Moon;
  readonly Sun = Sun;
  private readonly router = inject(Router);
  private readonly salaService = inject(SalaService);
  readonly temaService = inject(TemaService);

  readonly nome = signal('');
  readonly nomeSala = signal('');
  readonly codigo = signal('');
  readonly modo = signal<'criar' | 'entrar'>('criar');
  readonly erro = signal('');

  selecionarModo(modo: 'criar' | 'entrar'): void {
    this.modo.set(modo);
    this.erro.set('');
  }

  criarSala(): void {
    const nome = this.nome().trim();
    if (!nome) {
      this.erro.set('Informe seu nome para continuar.');
      return;
    }
    const sala = this.salaService.criarSala(this.nomeSala(), nome);
    void this.router.navigate(['/sala', sala.codigo]);
  }

  entrarNaSala(): void {
    const nome = this.nome().trim();
    const codigo = this.codigo().trim();
    if (!nome) {
      this.erro.set('Informe seu nome para continuar.');
      return;
    }
    if (!codigo) {
      this.erro.set('Informe o código da sala.');
      return;
    }
    const sala = this.salaService.entrarNaSala(codigo, nome);
    if (sala) {
      void this.router.navigate(['/sala', sala.codigo]);
    }
  }

  acaoPrincipal(): void {
    if (this.modo() === 'criar') {
      this.criarSala();
    } else {
      this.entrarNaSala();
    }
  }
}
