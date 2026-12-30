import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule, Spade, Check, Target, Coffee, Moon, Sun } from 'lucide-angular';
import { BotaoComponent } from '../../../../shared/components/botao/botao.component';
import { AvatarComponent } from '../../../../shared/components/avatar/avatar.component';
import { SalaService } from '../../../../core/services/sala.service';
import { TemaService } from '../../../../core/services/tema.service';

@Component({
  selector: 'app-sala-page',
  imports: [FormsModule, RouterLink, BotaoComponent, AvatarComponent, LucideAngularModule],
  templateUrl: './sala.page.html',
  styleUrl: './sala.page.css',
})
export class SalaPage {
  readonly Spade = Spade;
  readonly Check = Check;
  readonly Target = Target;
  readonly Coffee = Coffee;
  readonly Moon = Moon;
  readonly Sun = Sun;
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly salaService = inject(SalaService);
  readonly temaService = inject(TemaService);

  readonly valores = ['1', '2', '3', '5', '?', 'cafe'];

  readonly nomeEntrada = signal('');
  readonly erroEntrada = signal('');
  readonly copiado = signal(false);

  readonly sala = this.salaService.salaAtual;
  readonly usuario = this.salaService.usuarioAtual;
  readonly codigoRota = signal('');

  readonly votosRevelados = computed(() => this.sala()?.status === 'revelada');
  readonly todosVotaram = computed(() => {
    const sala = this.sala();
    if (!sala) return false;
    return sala.participantes.length > 0 && sala.participantes.every((p) => p.voto !== null);
  });
  readonly qtdVotos = computed(() => {
    const sala = this.sala();
    if (!sala) return 0;
    return sala.participantes.filter((p) => p.voto !== null).length;
  });

  readonly resumo = computed(() => {
    const sala = this.sala();
    if (!sala || sala.status !== 'revelada') return null;

    const numericos = sala.participantes
      .map((p) => p.voto)
      .filter((v): v is string => v !== null)
      .map((v) => Number(v))
      .filter((n) => Number.isFinite(n));

    const distribuicaoMap = new Map<string, number>();
    for (const p of sala.participantes) {
      if (p.voto === null) continue;
      distribuicaoMap.set(p.voto, (distribuicaoMap.get(p.voto) ?? 0) + 1);
    }
    const distribuicao = Array.from(distribuicaoMap.entries())
      .map(([valor, qtd]) => ({ valor, qtd }))
      .sort((a, b) => b.qtd - a.qtd);

    if (numericos.length === 0) {
      return { media: null as number | null, consenso: distribuicao.length === 1, distribuicao };
    }

    const media = numericos.reduce((acc, n) => acc + n, 0) / numericos.length;
    const consenso = distribuicao.length === 1;

    return { media: Math.round(media * 10) / 10, consenso, distribuicao };
  });

  constructor() {
    this.route.paramMap.subscribe((params) => {
      const codigo = (params.get('codigo') ?? '').toUpperCase();
      this.codigoRota.set(codigo);
      const atual = this.salaService.salaAtual();
      if (!atual || atual.codigo !== codigo) {
        this.salaService.abrirSala(codigo);
      }
    });
  }

  entrar(): void {
    const nome = this.nomeEntrada().trim();
    if (!nome) {
      this.erroEntrada.set('Informe seu nome para entrar na sala.');
      return;
    }
    const codigo = this.codigoRota();
    if (!codigo) return;
    this.salaService.entrarNaSala(codigo, nome);
    this.erroEntrada.set('');
  }

  votar(valor: string): void {
    this.salaService.votar(valor);
  }

  revelar(): void {
    this.salaService.revelar();
  }

  novaRodada(): void {
    this.salaService.novaRodada();
  }

  limparVotos(): void {
    this.salaService.limparVotos();
  }

  async copiarCodigo(): Promise<void> {
    const codigo = this.sala()?.codigo ?? this.codigoRota();
    if (!codigo) return;
    try {
      await navigator.clipboard.writeText(codigo);
      this.copiado.set(true);
      setTimeout(() => this.copiado.set(false), 1800);
    } catch {
      this.copiado.set(false);
    }
  }

  async copiarLink(): Promise<void> {
    const codigo = this.sala()?.codigo ?? this.codigoRota();
    if (!codigo) return;
    const url = `${window.location.origin}/sala/${codigo}`;
    try {
      await navigator.clipboard.writeText(url);
      this.copiado.set(true);
      setTimeout(() => this.copiado.set(false), 1800);
    } catch {
      this.copiado.set(false);
    }
  }

  sair(): void {
    void this.router.navigate(['/']);
  }
}
