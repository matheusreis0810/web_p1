import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../model/auth.service';
import { EsqueciSenha } from '../esqueci-senha/esqueci-senha';

@Component({
  imports: [CommonModule, FormsModule, RouterLink, EsqueciSenha],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  retorno: string | null = inject(ActivatedRoute).snapshot.queryParamMap.get('retorno');
  email: string = '';
  senha: string = '';
  tentou: boolean = false;
  esqueciAberto: boolean = false;
  erroLogin: string = '';
  carregando: boolean = false;

  entrar(f: NgForm): void {
    this.tentou = true;
    this.erroLogin = '';
    if (f.invalid) return;

    this.carregando = true;
    this.cdr.markForCheck();

    this.auth.entrar(this.email, this.senha).subscribe({
      next: sucesso => {
        this.carregando = false;
        if (sucesso) {
          this.router.navigateByUrl(this.destino());
        } else {
          this.erroLogin = 'E-mail ou senha inválidos!';
        }
        this.cdr.markForCheck();
      },
      error: erro => {
        this.carregando = false;
        this.erroLogin = 'Não foi possível realizar o login. Tente novamente.';
        console.error('Erro ao realizar login:', erro);
        this.cdr.markForCheck();
      }
    });
  }

  private destino(): string {
    const r = this.retorno;
    return r && r.startsWith('/') && !r.startsWith('//') ? r : '/';
  }
}
