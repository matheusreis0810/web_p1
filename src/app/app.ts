import { Component, signal, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './components/header/header';
import { ProdutoService } from './model/produto.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  protected readonly title = signal('trabalho-web-p1');
  private produtos = inject(ProdutoService);

  ngOnInit(): void {
    this.produtos.carregarProdutos();
  }
}
