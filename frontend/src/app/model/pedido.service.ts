import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PedidoApi } from './pedido-api';

@Injectable({ providedIn: 'root' })
export class PedidoService {
  private readonly url = 'http://localhost:8081/api/pedido';

  constructor(private http: HttpClient) {}

  carregar(codigo: number): Observable<PedidoApi> {
    return this.http.get<PedidoApi>(`${this.url}/${codigo}`);
  }

  gravar(pedido: PedidoApi): Observable<string> {
    return this.http.post(this.url, pedido, { responseType: 'text' });
  }

  alterar(pedido: PedidoApi): Observable<string> {
    return this.http.put(this.url, pedido, { responseType: 'text' });
  }

  remover(codigo: number): Observable<string> {
    return this.http.delete(`${this.url}/${codigo}`, { responseType: 'text' });
  }
}
