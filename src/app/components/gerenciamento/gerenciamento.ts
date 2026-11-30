
import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm, NgModel } from '@angular/forms';

import { Cliente } from '../../model/cliente';
import { ClienteService } from '../../model/cliente.service';

import { Produto } from '../../model/produto';
import { OpcaoProduto } from '../../model/opcao-produto';
import { ProdutoService } from '../../model/produto.service';

import { PedidoApi } from '../../model/pedido-api';
import { PedidoService } from '../../model/pedido.service';

type AbaGerenciamento = 'produtos' | 'clientes' | 'pedidos';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-gerenciamento',
  templateUrl: './gerenciamento.html',
  styleUrl: './gerenciamento.css'
})
export class Gerenciamento implements OnInit {

  private clientesService = inject(ClienteService);
  private produtosService = inject(ProdutoService);
  private pedidosService = inject(PedidoService);
  private cdr = inject(ChangeDetectorRef);

  aba: AbaGerenciamento = 'produtos';

  mensagem: string = '';
  erro: string = '';
  carregando: boolean = false;

  listaProdutos: Produto[] = [];
  produto: Produto = new Produto();

  codigoClienteBusca: number | null = null;
  cliente: Cliente = new Cliente();
  clienteConsultado: boolean = false;
  tentouCliente: boolean = false;
  confirmaSenhaCliente: string = '';

  codigoPedidoBusca: number | null = null;
  pedido: PedidoApi | null = null;

  get senhasDiferentesCliente(): boolean {
    return this.cliente.senha !== this.confirmaSenhaCliente;
  }

  ngOnInit(): void {
    this.carregarProdutos();
  }

  selecionarAba(aba: AbaGerenciamento): void {
    this.aba = aba;
    this.mensagem = '';
    this.erro = '';

    if (aba === 'produtos') {
      this.carregarProdutos();
    }
  }

  carregarProdutos(): void {
    this.carregando = true;

    this.produtosService.listarTodos().subscribe({
      next: lista => {
        this.listaProdutos = lista ?? [];
        this.carregando = false;
        this.cdr.markForCheck();
      },
      error: erro => {
        this.carregando = false;
        this.erro = 'Não foi possível carregar os produtos. Confira o backend.';
        console.error('Erro ao carregar produtos:', erro);
        this.cdr.markForCheck();
      }
    });
  }

  novoProduto(): void {
    this.produto = new Produto();
    this.mensagem = '';
    this.erro = '';
  }

  editarProduto(item: Produto): void {
    this.produto = Object.assign(
      new Produto(),
      item,
      { opcoes: [...(item.opcoes ?? [])] }
    );

    this.mensagem = '';
    this.erro = '';
  }

  adicionarOpcao(): void {
    const nova = new OpcaoProduto();
    nova.titulo = 'Cor';
    this.produto.opcoes.push(nova);
  }

  removerOpcao(indice: number): void {
    this.produto.opcoes.splice(indice, 1);
  }

  salvarProduto(f: NgForm): void {
    if (f.invalid || this.carregando) return;

    this.carregando = true;
    this.mensagem = '';
    this.erro = '';

    const edicao = this.produto.codigo > 0;

    const requisicao = edicao
      ? this.produtosService.alterar(this.produto)
      : this.produtosService.gravar(this.produto);

    requisicao.subscribe({
      next: resposta => {
        this.carregando = false;

        if (String(resposta ?? '').toLowerCase().includes('não existe')) {
          this.erro = resposta;
        } else {
          this.novoProduto();

          this.mensagem = resposta ||
            (edicao
              ? 'Produto alterado com sucesso!'
              : 'Produto cadastrado com sucesso!');

          this.carregarProdutos();
        }

        this.cdr.markForCheck();
      },
      error: erro => {
        this.carregando = false;
        this.erro = 'Não foi possível salvar o produto.';
        console.error('Erro ao salvar produto:', erro);
        this.cdr.markForCheck();
      }
    });
  }

  excluirProduto(item: Produto): void {
    if (this.carregando) return;

    this.carregando = true;
    this.mensagem = '';
    this.erro = '';

    this.produtosService.remover(item.codigo).subscribe({
      next: resposta => {
        this.carregando = false;

        if (String(resposta ?? '').toLowerCase().includes('não existe')) {
          this.erro = resposta;
        } else {
          if (this.produto.codigo === item.codigo) {
            this.novoProduto();
          }

          this.mensagem = resposta || 'Produto removido com sucesso!';
          this.carregarProdutos();
        }

        this.cdr.markForCheck();
      },
      error: erro => {
        this.carregando = false;
        this.erro = 'Não foi possível excluir o produto.';
        console.error('Erro ao excluir produto:', erro);
        this.cdr.markForCheck();
      }
    });
  }

  novoCliente(): void {
    this.cliente = new Cliente();
    this.clienteConsultado = false;
    this.codigoClienteBusca = null;
    this.tentouCliente = false;
    this.confirmaSenhaCliente = '';
    this.mensagem = '';
    this.erro = '';
  }

  consultarCliente(): void {
    if (!this.codigoClienteBusca || this.codigoClienteBusca <= 0) {
      this.erro = 'Informe um código de cliente válido.';
      return;
    }

    this.carregando = true;
    this.mensagem = '';
    this.erro = '';

    this.clientesService.carregar(this.codigoClienteBusca).subscribe({
      next: cliente => {
        this.carregando = false;

        if (!cliente || cliente.codigo <= 0) {
          this.clienteConsultado = false;
          this.erro = 'Cliente não encontrado.';
        } else {
          this.cliente = Object.assign(new Cliente(), cliente);

          this.cliente.cpf = this.mascararCpf(this.cliente.cpf);
          this.cliente.telefone = this.mascararTelefone(this.cliente.telefone);

          this.clienteConsultado = true;
          this.tentouCliente = false;
          this.confirmaSenhaCliente = '';
          this.mensagem = 'Cliente consultado.';
        }

        this.cdr.markForCheck();
      },
      error: erro => {
        this.carregando = false;
        this.erro = 'Não foi possível consultar o cliente.';
        console.error('Erro ao consultar cliente:', erro);
        this.cdr.markForCheck();
      }
    });
  }

  salvarCliente(f: NgForm): void {
    this.tentouCliente = true;

    if (
      f.invalid ||
      (this.cliente.codigo === 0 && this.senhasDiferentesCliente) ||
      this.carregando
    ) {
      return;
    }

    this.cliente.nome = this.cliente.nome.trim();
    this.cliente.email = this.cliente.email.trim().toLowerCase();
    this.cliente.cpf = (this.cliente.cpf ?? '').replace(/\D/g, '');
    this.cliente.telefone = (this.cliente.telefone ?? '').replace(/\D/g, '');

    this.carregando = true;
    this.mensagem = '';
    this.erro = '';

    const edicao = this.cliente.codigo > 0;

    const requisicao = edicao
      ? this.clientesService.alterar(this.cliente)
      : this.clientesService.gravar(this.cliente);

    requisicao.subscribe({
      next: resposta => {
        this.carregando = false;

        if (!resposta || resposta.codigo <= 0) {
          this.erro = edicao
            ? 'Não foi possível alterar o cliente. Confira o código.'
            : 'Não foi possível cadastrar o cliente.';
        } else {
          this.cliente = Object.assign(new Cliente(), resposta);

          this.cliente.cpf = this.mascararCpf(this.cliente.cpf);
          this.cliente.telefone = this.mascararTelefone(this.cliente.telefone);

          this.clienteConsultado = true;
          this.codigoClienteBusca = resposta.codigo;
          this.confirmaSenhaCliente = '';
          this.tentouCliente = false;

          this.mensagem = edicao
            ? 'Cliente alterado com sucesso!'
            : 'Cliente cadastrado com sucesso!';
        }

        this.cdr.markForCheck();
      },
      error: erro => {
        this.carregando = false;
        this.erro = 'Não foi possível salvar o cliente.';
        console.error('Erro ao salvar cliente:', erro);
        this.cdr.markForCheck();
      }
    });
  }

  excluirCliente(): void {
    if (!this.cliente.codigo || this.carregando) return;

    this.carregando = true;
    this.mensagem = '';
    this.erro = '';

    this.clientesService.remover(this.cliente.codigo).subscribe({
      next: resposta => {
        this.carregando = false;
        this.novoCliente();
        this.mensagem = resposta || 'Cliente removido com sucesso!';
        this.cdr.markForCheck();
      },
      error: erro => {
        this.carregando = false;
        this.erro = 'Não foi possível excluir o cliente.';
        console.error('Erro ao excluir cliente:', erro);
        this.cdr.markForCheck();
      }
    });
  }

  mascarar(
    campo: NgModel,
    valor: string,
    mascara: (valor: string) => string
  ): void {
    const formatado = mascara(valor);

    if (formatado !== valor) {
      campo.control.setValue(formatado);
    }
  }

  mascararCpf(valor: string): string {
    const n = (valor ?? '').replace(/\D/g, '').slice(0, 11);

    return n
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }

  mascararTelefone(valor: string): string {
    const n = (valor ?? '').replace(/\D/g, '').slice(0, 11);

    if (n.length === 0) return '';
    if (n.length <= 2) return `(${n}`;
    if (n.length <= 7) return `(${n.slice(0, 2)}) ${n.slice(2)}`;

    return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
  }

  consultarPedido(): void {
    if (!this.codigoPedidoBusca || this.codigoPedidoBusca <= 0) {
      this.erro = 'Informe um código de pedido válido.';
      return;
    }

    this.carregando = true;
    this.mensagem = '';
    this.erro = '';

    this.pedidosService.carregar(this.codigoPedidoBusca).subscribe({
      next: pedido => {
        this.carregando = false;

        if (!pedido || pedido.codigoPedido <= 0) {
          this.pedido = null;
          this.erro = 'Pedido não encontrado.';
        } else {
          this.pedido = {
            ...pedido,
            itens: pedido.itens ?? []
          };

          this.mensagem = 'Pedido consultado.';
        }

        this.cdr.markForCheck();
      },
      error: erro => {
        this.carregando = false;
        this.erro = 'Não foi possível consultar o pedido.';
        console.error('Erro ao consultar pedido:', erro);
        this.cdr.markForCheck();
      }
    });
  }

  salvarPedido(): void {
    if (!this.pedido || this.carregando) return;

    this.carregando = true;
    this.mensagem = '';
    this.erro = '';

    this.pedidosService.alterar(this.pedido).subscribe({
      next: resposta => {
        this.carregando = false;

        if (String(resposta ?? '').toLowerCase().includes('não encontrado')) {
          this.erro = resposta;
        } else {
          this.mensagem = resposta || 'Pedido alterado com sucesso!';
        }

        this.cdr.markForCheck();
      },
      error: erro => {
        this.carregando = false;
        this.erro = 'Não foi possível alterar o pedido.';
        console.error('Erro ao alterar pedido:', erro);
        this.cdr.markForCheck();
      }
    });
  }

  excluirPedido(): void {
    if (!this.pedido || this.carregando) return;

    const codigo = this.pedido.codigoPedido;

    this.carregando = true;
    this.mensagem = '';
    this.erro = '';

    this.pedidosService.remover(codigo).subscribe({
      next: resposta => {
        this.carregando = false;
        this.mensagem = resposta || 'Pedido removido com sucesso!';
        this.pedido = null;
        this.codigoPedidoBusca = null;
        this.cdr.markForCheck();
      },
      error: erro => {
        this.carregando = false;
        this.erro = 'Não foi possível excluir o pedido.';
        console.error('Erro ao excluir pedido:', erro);
        this.cdr.markForCheck();
      }
    });
  }
}
