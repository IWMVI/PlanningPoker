import { Injectable, computed, signal } from '@angular/core';
import { Participante, Sala, StatusRodada } from '../../shared/modelos/sala.model';

const AVATARES = [
  'personagem-01',
  'personagem-02',
  'personagem-03',
  'personagem-04',
  'personagem-05',
  'personagem-06',
];

const NOMES_DEMO = ['Ana', 'Carlos', 'Mariana', 'João', 'Beatriz', 'Lucas'];

function gerarCodigo(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let codigo = '';
  for (let i = 0; i < 6; i += 1) {
    codigo += chars[Math.floor(Math.random() * chars.length)];
  }
  return codigo;
}

function criarId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

@Injectable({ providedIn: 'root' })
export class SalaService {
  private readonly salas = signal<Sala[]>([]);

  readonly salaAtual = signal<Sala | null>(null);
  readonly usuarioAtualId = signal<string | null>(null);

  readonly usuarioAtual = computed(() => {
    const sala = this.salaAtual();
    const id = this.usuarioAtualId();
    if (!sala || !id) return null;
    return sala.participantes.find((p) => p.id === id) ?? null;
  });

  criarSala(nomeSala: string, nomeJogador: string): Sala {
    const usuario: Participante = {
      id: criarId(),
      nome: nomeJogador.trim(),
      avatar: AVATARES[Math.floor(Math.random() * AVATARES.length)],
      voto: null,
    };

    const sala: Sala = {
      codigo: gerarCodigo(),
      nome: nomeSala.trim() || 'Nova sala',
      rodada: 1,
      status: 'votando',
      participantes: [usuario, ...this.criarParticipantesDemo()],
    };

    this.salas.update((lista) => [sala, ...lista.filter((s) => s.codigo !== sala.codigo)]);
    this.salaAtual.set(sala);
    this.usuarioAtualId.set(usuario.id);
    return sala;
  }

  entrarNaSala(codigo: string, nomeJogador: string): Sala | null {
    const codigoNormalizado = codigo.trim().toUpperCase();
    const existente = this.salas().find((s) => s.codigo === codigoNormalizado);

    if (!existente) {
      // Protótipo sem backend: permite criar/entrar por código direto.
      const usuario: Participante = {
        id: criarId(),
        nome: nomeJogador.trim(),
        avatar: AVATARES[Math.floor(Math.random() * AVATARES.length)],
        voto: null,
      };
      const sala: Sala = {
        codigo: codigoNormalizado || gerarCodigo(),
        nome: `Sala ${codigoNormalizado || 'nova'}`,
        rodada: 1,
        status: 'votando',
        participantes: [usuario, ...this.criarParticipantesDemo()],
      };
      this.salas.update((lista) => [sala, ...lista.filter((s) => s.codigo !== sala.codigo)]);
      this.salaAtual.set(sala);
      this.usuarioAtualId.set(usuario.id);
      return sala;
    }

    const usuario: Participante = {
      id: criarId(),
      nome: nomeJogador.trim(),
      avatar: AVATARES[Math.floor(Math.random() * AVATARES.length)],
      voto: null,
    };

    const atualizada: Sala = {
      ...existente,
      participantes: [...existente.participantes, usuario],
    };

    this.persistirSala(atualizada);
    this.salaAtual.set(atualizada);
    this.usuarioAtualId.set(usuario.id);
    return atualizada;
  }

  abrirSala(codigo: string): Sala | null {
    const codigoNormalizado = codigo.trim().toUpperCase();
    const sala = this.salas().find((s) => s.codigo === codigoNormalizado) ?? null;
    if (sala) {
      this.salaAtual.set(sala);
      // Não assume identidade do usuário ao abrir por link: a tela pede o nome.
    } else {
      this.salaAtual.set(null);
      this.usuarioAtualId.set(null);
    }
    return sala;
  }

  votar(valor: string): void {
    this.atualizarSalaAtual((sala) => {
      if (sala.status !== 'votando') return sala;
      const usuarioId = this.usuarioAtualId();
      if (!usuarioId) return sala;
      return {
        ...sala,
        participantes: sala.participantes.map((p) =>
          p.id === usuarioId ? { ...p, voto: p.voto === valor ? null : valor } : p,
        ),
      };
    });
  }

  revelar(): void {
    this.atualizarSalaAtual((sala) => this.definirStatus(sala, 'revelada'));
  }

  novaRodada(): void {
    this.atualizarSalaAtual((sala) => ({
      ...sala,
      rodada: sala.rodada + 1,
      status: 'votando',
      participantes: sala.participantes.map((p) => ({ ...p, voto: null })),
    }));
  }

  limparVotos(): void {
    this.atualizarSalaAtual((sala) => ({
      ...sala,
      status: 'votando',
      participantes: sala.participantes.map((p) => ({ ...p, voto: null })),
    }));
  }

  private definirStatus(sala: Sala, status: StatusRodada): Sala {
    return { ...sala, status };
  }

  private atualizarSalaAtual(mutador: (sala: Sala) => Sala): void {
    const atual = this.salaAtual();
    if (!atual) return;
    const nova = mutador(atual);
    this.persistirSala(nova);
    this.salaAtual.set(nova);
  }

  private persistirSala(sala: Sala): void {
    this.salas.update((lista) => {
      const existe = lista.some((s) => s.codigo === sala.codigo);
      if (!existe) return [sala, ...lista];
      return lista.map((s) => (s.codigo === sala.codigo ? sala : s));
    });
  }

  private criarParticipantesDemo(): Participante[] {
    // Alguns participantes fictícios para a sala parecer "viva" no protótipo.
    return NOMES_DEMO.slice(0, 3).map((nome, indice) => ({
      id: criarId(),
      nome,
      avatar: AVATARES[(indice + 2) % AVATARES.length],
      voto: null,
    }));
  }
}
