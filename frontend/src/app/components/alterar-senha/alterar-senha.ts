import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ClienteService } from '../../model/cliente.service';

@Component({
  imports: [CommonModule, FormsModule, RouterLink],
  selector: 'app-alterar-senha',
  templateUrl: './alterar-senha.html',
})
export class AlterarSenha {
  private service = inject(ClienteService);
  private cdr = inject(ChangeDetectorRef);

  email: string = '';
  senhaTemporaria: string = '';
  novaSenha: string = '';
  confirmaSenha: string = '';
  tentou: boolean = false;
  carregando: boolean = false;
  sucesso: boolean = false;
  mensagem: string = '';

  get senhasDiferentes(): boolean {
    return this.novaSenha !== this.confirmaSenha;
  }

  alterar(f: NgForm): void {
    this.tentou = true;
    this.sucesso = false;
    this.mensagem = '';
    if (f.invalid || this.senhasDiferentes) return;

    this.carregando = true;
    this.cdr.markForCheck();

    this.service.alterarSenha(
      this.email.trim().toLowerCase(),
      this.senhaTemporaria,
      this.novaSenha
    ).subscribe({
      next: resposta => {
        this.carregando = false;
        this.mensagem = resposta;
        this.sucesso = resposta.toLowerCase().includes('sucesso');
        if (this.sucesso) {
          this.senhaTemporaria = '';
          this.novaSenha = '';
          this.confirmaSenha = '';
          this.tentou = false;
        }
        this.cdr.markForCheck();
      },
      error: erro => {
        this.carregando = false;
        this.mensagem = 'Não foi possível alterar a senha. Verifique os dados.';
        console.error('Erro ao alterar senha:', erro);
        this.cdr.markForCheck();
      }
    });
  }
}
