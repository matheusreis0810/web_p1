import {
  Component,
  ElementRef,
  HostListener,
  afterNextRender,
  output,
  viewChild,
  ChangeDetectorRef,
  inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  imports: [CommonModule, FormsModule],
  selector: 'app-esqueci-senha',
  styleUrl: './esqueci-senha.css',
  templateUrl: './esqueci-senha.html',
})
export class EsqueciSenha {
  fechar = output<void>();
  campo = viewChild<ElementRef<HTMLInputElement>>('campo');

  private http = inject(HttpClient);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);

  email: string = '';
  tentou: boolean = false;
  enviado: boolean = false;
  carregando: boolean = false;
  mensagem: string = '';

  constructor() {
    afterNextRender(() => this.campo()?.nativeElement.focus());
  }

  enviar(f: NgForm): void {
    this.tentou = true;
    this.enviado = false;
    this.mensagem = '';
    if (f.invalid) return;

    this.carregando = true;
    this.cdr.markForCheck();

    this.http.patch(
      'http://localhost:8081/api/cliente/resetarSenha',
      { email: this.email.trim().toLowerCase() },
      { responseType: 'text' }
    ).subscribe({
      next: resposta => {
        this.carregando = false;
        this.mensagem = resposta;
        this.enviado = resposta.includes('Senha temporária definida!');
        this.cdr.markForCheck();
      },
      error: erro => {
        this.carregando = false;
        this.mensagem = 'Não foi possível recuperar a senha. Tente novamente.';
        console.error('Erro ao recuperar senha:', erro);
        this.cdr.markForCheck();
      }
    });
  }

  irParaAlterarSenha(): void {
    this.fechar.emit();
    this.router.navigateByUrl('/alterar-senha');
  }

  @HostListener('document:keydown.escape')
  aoApertarEsc(): void {
    this.fechar.emit();
  }
}
