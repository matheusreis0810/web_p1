import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Cliente } from './cliente';

@Injectable({ providedIn: 'root' })
export class ClienteService {
  private readonly url = 'http://localhost:8081/api/cliente';

  constructor(private http: HttpClient) {}

  carregar(codigo: number): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.url}/${codigo}`);
  }

  gravar(obj: Cliente): Observable<Cliente> {
    return this.http.post<Cliente>(this.url, obj);
  }

  alterar(obj: Cliente): Observable<Cliente> {
    return this.http.put<Cliente>(this.url, obj);
  }

  remover(codigo: number): Observable<string> {
    return this.http.delete(`${this.url}/${codigo}`, { responseType: 'text' });
  }

  resetarSenha(email: string): Observable<string> {
    return this.http.patch(`${this.url}/resetarSenha`, { email }, { responseType: 'text' });
  }

  alterarSenha(email: string, senhaTemporaria: string, novaSenha: string): Observable<string> {
    // O ClienteController atual recebe a senha antiga pelo atributo cpf.
    return this.http.patch(
      `${this.url}/alterarSenha`,
      { email, cpf: senhaTemporaria, senha: novaSenha },
      { responseType: 'text' }
    );
  }
}
