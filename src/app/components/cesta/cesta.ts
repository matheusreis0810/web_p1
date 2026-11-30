import { Component, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CestaService } from '../../model/cesta.service';
import { AuthService } from '../../model/auth.service';
import { Pedido } from '../../model/pedido';

@Component({
  imports: [CommonModule, RouterLink],
  selector: 'app-cesta',
  styleUrl: './cesta.css',
  templateUrl: './cesta.html',
})
export class Cesta {
  cesta = inject(CestaService);
  private auth = inject(AuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  pedidoFeito: Pedido | null = null;
  carregando: boolean = false;
  erroPedido: string = '';

  limparCesta(): void {
    this.cesta.limpar();
  }

  finalizar(): void {
    const usuario = this.auth.usuario();
    if (!usuario) {
      this.router.navigate(['/login'], { queryParams: { retorno: '/cesta' } });
      return;
    }
    if (this.cesta.itens().length === 0 || this.carregando) return;

    this.carregando = true;
    this.erroPedido = '';
    this.cdr.markForCheck();

    this.cesta.finalizar(usuario.email).subscribe({
      next: pedido => {
        this.pedidoFeito = pedido;
        this.carregando = false;
        this.cdr.markForCheck();
      },
      error: erro => {
        this.carregando = false;
        this.erroPedido = 'Não foi possível finalizar o pedido. Confira se o backend está funcionando e tente novamente.';
        console.error('Erro ao gravar pedido:', erro);
        this.cdr.markForCheck();
      }
    });
  }
}
