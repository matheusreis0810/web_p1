import { Injectable, afterNextRender, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, tap, Observable } from 'rxjs';
import { ItemCesta } from './item-cesta';
import { OpcaoProduto } from './opcao-produto';
import { Pedido } from './pedido';
import { Produto } from './produto';
import { ProdutoService } from './produto.service';

@Injectable({ providedIn: 'root' })
export class CestaService {
  private produtos = inject(ProdutoService);
  private http = inject(HttpClient);

  itens = signal<ItemCesta[]>([]);
  carregada = signal(false);
  quantidade = computed(() => this.itens().reduce((soma, item) => soma + item.quantidade, 0));
  total = computed(() => this.itens().reduce((soma, item) => soma + item.valorTotal, 0));

  constructor() {
    afterNextRender(() => {
      try {
        const json = localStorage.getItem('cesta');
        if (json != null) this.itens.set(this.aproveitar(JSON.parse(json)));
      } catch {
        this.itens.set([]);
      }
      this.carregada.set(true);
    });
  }

  adicionar(obj: Produto, opcao?: OpcaoProduto): boolean {
    const lista = [...this.itens()];
    const existente = lista.find(item =>
      item.produto.codigo === obj.codigo && item.opcao === (opcao?.nome ?? '')
    );

    if (existente) {
      if (existente.quantidade >= existente.estoque) return false;
      existente.quantidade++;
      existente.valorTotal = existente.valorUnitario * existente.quantidade;
    } else {
      const novo = new ItemCesta(obj, opcao);
      if (novo.estoque < 1) return false;
      lista.push(novo);
    }

    this.salvar(lista);
    return true;
  }

  alterarQuantidade(item: ItemCesta, variacao: number): boolean {
    const lista = [...this.itens()];
    const alvo = lista.find(atual => this.mesmaLinha(atual, item));
    if (!alvo) return false;

    const nova = alvo.quantidade + variacao;
    if (nova < 1 || nova > alvo.estoque) return false;

    alvo.quantidade = nova;
    alvo.valorTotal = alvo.valorUnitario * nova;
    this.salvar(lista);
    return true;
  }

  remover(item: ItemCesta): void {
    this.salvar(this.itens().filter(atual => !this.mesmaLinha(atual, item)));
  }

  finalizar(email: string): Observable<Pedido> {
    const itensCompra = this.itens().map(item => ({
      codigoProduto: item.produto.codigo,
      opcao: item.opcao,
      cor: item.cor,
      quantidade: item.quantidade,
      valorUnitario: item.valorUnitario,
      valorTotal: item.valorTotal
    }));
    const totalCompra = this.total();
    const pedidoLocal = new Pedido();
    pedidoLocal.data = new Date().toISOString();
    pedidoLocal.email = email;
    pedidoLocal.itens = this.itens().map(item => Object.assign(new ItemCesta(item.produto), item));
    pedidoLocal.total = totalCompra;

    const pedidoApi = {
      email,
      valorTotal: totalCompra,
      entrega: '',
      obs: '',
      itens: itensCompra
    };

    return this.http.post('http://localhost:8081/api/pedido', pedidoApi, {
      responseType: 'text'
    }).pipe(
      map(resposta => {
        pedidoLocal.mensagem = resposta;
        const codigo = resposta.match(/(\d+)\s*$/);
        if (codigo) pedidoLocal.numero = Number(codigo[1]);
        return pedidoLocal;
      }),
      tap(() => this.limpar())
    );
  }

  limpar(): void {
    this.salvar([]);
  }

  private mesmaLinha(a: ItemCesta, b: ItemCesta): boolean {
    return a.produto.codigo === b.produto.codigo && a.opcao === b.opcao;
  }

  private aproveitar(salvos: ItemCesta[]): ItemCesta[] {
    return salvos
      .filter(item => this.produtos.buscarPorCodigo(item.produto?.codigo)?.nome === item.produto?.nome)
      .map(item => Object.assign(item, {
        opcao: item.opcao ?? '',
        cor: item.cor ?? '',
        estoque: item.estoque ?? item.produto.estoque
      }));
  }

  private salvar(lista: ItemCesta[]): void {
    this.itens.set(lista);
    if (typeof localStorage === 'undefined') return;
    if (lista.length > 0) localStorage.setItem('cesta', JSON.stringify(lista));
    else localStorage.removeItem('cesta');
  }
}
