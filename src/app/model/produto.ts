import { OpcaoProduto } from './opcao-produto';

export class Produto {
  codigo: number = 0;
  nome: string = '';
  descritivo: string = '';
  valor: number = 0;
  valorPromo: number = 0;
  estoque: number = 0;
  destaque: number = 0;
  opcoes: OpcaoProduto[] = [];
}
