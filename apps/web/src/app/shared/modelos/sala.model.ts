export type StatusRodada = 'votando' | 'revelada';

export interface Participante {
  id: string;
  nome: string;
  avatar: string;
  voto: string | null;
}

export interface Sala {
  codigo: string;
  nome: string;
  rodada: number;
  status: StatusRodada;
  participantes: Participante[];
}
