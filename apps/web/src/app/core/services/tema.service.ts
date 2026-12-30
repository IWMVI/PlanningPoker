import { Injectable, effect, signal } from '@angular/core';

export type Tema = 'claro' | 'escuro';

const CHAVE = 'planning-poker-tema';

@Injectable({ providedIn: 'root' })
export class TemaService {
  readonly tema = signal<Tema>(this.temaInicial());

  constructor() {
    effect(() => {
      const tema = this.tema();
      const escuro = tema === 'escuro';
      document.documentElement.classList.toggle('dark', escuro);
      document.documentElement.style.colorScheme = escuro ? 'dark' : 'light';
      try {
        localStorage.setItem(CHAVE, tema);
      } catch {
        // ignora indisponibilidade de storage
      }
    });
  }

  alternar(): void {
    this.tema.update((t) => (t === 'escuro' ? 'claro' : 'escuro'));
  }

  private temaInicial(): Tema {
    try {
      const salvo = localStorage.getItem(CHAVE);
      if (salvo === 'claro' || salvo === 'escuro') return salvo;
    } catch {
      // ignora
    }
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'escuro';
    }
    return 'claro';
  }
}
