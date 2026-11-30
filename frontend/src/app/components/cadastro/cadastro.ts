import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm, NgModel } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';

@Component({
  imports: [CommonModule, FormsModule, RouterLink],
  selector: 'app-cadastro',
  styleUrl: './cadastro.css',
  templateUrl: './cadastro.html',
})
export class Cadastro {
  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);

  nome: string = '';
  email: string = '';
  senha: string = '';
  confirmaSenha: string = '';
  cpf: string = '';
  telefone: string = '';

  tentou: boolean = false;
  sucesso: boolean = false;
  carregando: boolean = false;
  erroCadastro: string = '';

  get senhasDiferentes(): boolean {
    return this.senha !== this.confirmaSenha;
  }

  cadastrar(f: NgForm): void {
    this.tentou = true;
    this.sucesso = false;
    this.erroCadastro = '';

    if (f.invalid || this.senhasDiferentes) return;

    const cliente = {
      nome: this.nome.trim(),
      email: this.email.trim().toLowerCase(),
      senha: this.senha,
      cpf: this.cpf.replace(/\D/g, ''),
      telefone: this.telefone.replace(/\D/g, '')
    };

    this.carregando = true;
    this.cdr.markForCheck();

    this.http.post<{codigo?: number}>('http://localhost:8081/api/cliente', cliente).subscribe({
      next: resposta => {
        this.carregando = false;
        if (resposta && Number(resposta.codigo) > 0) {
          f.resetForm({ nome: '', email: '', senha: '', confirmaSenha: '', cpf: '', telefone: '' });
          this.tentou = false;
          this.sucesso = true;
        } else {
          this.erroCadastro = 'Não foi possível confirmar o cadastro. Verifique os dados.';
        }
        this.cdr.markForCheck();
      },
      error: erro => {
        this.carregando = false;
        this.erroCadastro = 'Não foi possível realizar o cadastro. Tente novamente.';
        console.error('Erro ao cadastrar cliente:', erro);
        this.cdr.markForCheck();
      }
    });
  }

  mascarar(campo: NgModel, valor: string, mascara: (valor: string) => string): void {
    const formatado = mascara(valor);
    if (formatado !== valor) campo.control.setValue(formatado);
  }

  mascararCpf(valor: string): string {
    const n = (valor ?? '').replace(/\D/g, '').slice(0, 11);
    return n.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
  }

  mascararTelefone(valor: string): string {
    const n = (valor ?? '').replace(/\D/g, '').slice(0, 11);
    if (n.length === 0) return '';
    if (n.length <= 2) return `(${n}`;
    if (n.length <= 7) return `(${n.slice(0, 2)}) ${n.slice(2)}`;
    return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
  }
}
