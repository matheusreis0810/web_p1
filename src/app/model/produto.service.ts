import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Produto } from './produto';
import { GrupoOpcoes } from './opcao-produto';

@Injectable({ providedIn: 'root' })
export class ProdutoService {
  private readonly url = 'http://localhost:8081/api/produto';
  lista: Produto[] = [];
  private versaoLista = signal(0);

  constructor(private http: HttpClient) {}

  carregarProdutos(): void {
    this.listarTodos().subscribe({
      next: resposta => {
        // Mantém a referência do array usada pelos componentes da loja.
        this.lista.splice(0, this.lista.length, ...resposta);
        this.versaoLista.update(valor => valor + 1);
      },
      error: erro => console.error('Erro ao carregar produtos:', erro)
    });
  }

  listarTodos(): Observable<Produto[]> {
    return this.http.get<Produto[]>(this.url);
  }

  carregar(codigo: number): Observable<Produto> {
    return this.http.get<Produto>(`${this.url}/${codigo}`);
  }

  gravar(obj: Produto): Observable<string> {
    return this.http.post(this.url, obj, { responseType: 'text' });
  }

  alterar(obj: Produto): Observable<string> {
    return this.http.put(this.url, obj, { responseType: 'text' });
  }

  remover(codigo: number): Observable<string> {
    return this.http.delete(`${this.url}/${codigo}`, { responseType: 'text' });
  }

  opcoesDe(codigo: number): GrupoOpcoes | undefined {
    this.versaoLista();
    const produto = this.buscarPorCodigo(codigo);
    if (!produto || !produto.opcoes?.length) return undefined;
    return {
      titulo: produto.opcoes[0].titulo || 'Cor',
      opcoes: produto.opcoes
    };
  }

  buscarPorCodigo(codigo: number): Produto | undefined {
    this.versaoLista();
    return this.lista.find(produto => produto.codigo === codigo);
  }

  buscar(termo: string): Produto[] {
    this.versaoLista();
    const normalizar = (texto: string) =>
      texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
        .replace(/eis\b/g, 'el').replace(/(\w{3,})s\b/g, '$1');

    const palavras = normalizar(termo.trim()).split(/\s+/).filter(Boolean);
    if (!palavras.length) return this.lista;

    return this.lista.filter(produto => {
      const opcoes = (produto.opcoes ?? []).map(opcao => opcao.nome);
      const texto = normalizar([produto.nome, produto.descritivo, ...opcoes].join(' '));
      return palavras.every(palavra => texto.includes(palavra));
    });
  }
}
