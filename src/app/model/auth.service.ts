import { Injectable, afterNextRender, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, catchError, of } from 'rxjs';

export interface Usuario {
  codigo: number;
  nome: string;
  email: string;
}

interface ClienteResposta {
  codigo: number;
  nome: string;
  email: string;
  ativo: number;
}

export function nomeDoEmail(email: string): string {
  const prefixo = email.split('@')[0];
  const primeiro = prefixo.split(/[._\-+\d]+/).find(parte => parte !== '') ?? prefixo;
  return primeiro.charAt(0).toUpperCase() + primeiro.slice(1);
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  usuario = signal<Usuario | null>(null);

  constructor(private http: HttpClient) {
    afterNextRender(() => {
      const salvo = this.ler<Usuario | null>('usuario', null);
      this.usuario.set(salvo);
    });
  }

  entrar(email: string, senha: string): Observable<boolean> {
    return this.http.post<ClienteResposta>(
      'http://localhost:8081/api/cliente/login',
      { email: email.trim().toLowerCase(), senha }
    ).pipe(
      map(cliente => {
        if (!cliente || cliente.codigo <= 0) return false;

        const usuario: Usuario = {
          codigo: cliente.codigo,
          nome: cliente.nome,
          email: cliente.email
        };

        this.usuario.set(usuario);
        localStorage.setItem('usuario', JSON.stringify(usuario));
        return true;
      }),
      catchError(() => of(false))
    );
  }

  sair(): void {
    this.usuario.set(null);
    localStorage.removeItem('usuario');
  }

  private ler<T>(chave: string, padrao: T): T {
    try {
      const json = localStorage.getItem(chave);
      return json != null ? JSON.parse(json) : padrao;
    } catch {
      return padrao;
    }
  }
}
