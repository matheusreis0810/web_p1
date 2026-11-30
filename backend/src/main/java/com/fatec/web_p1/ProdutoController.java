
package com.fatec.web_p1;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = "*")
public class ProdutoController {

    @Autowired
    private ProdutoRepository bd;

    @GetMapping("/api/produto")
    public List<Produto> listar() {
        return bd.findAll();
    }

    @PostMapping("/api/produto")
    public String gravar(@RequestBody Produto obj) {
        if (obj.getOpcoes() != null) {
            for (OpcaoProduto opcao : obj.getOpcoes()) {
                opcao.setProduto(obj);
            }
        }

        bd.save(obj);
        return "Produto gravado com sucesso! " + obj.getCodigo();
    }

    @PutMapping("/api/produto")
    public String alterar(@RequestBody Produto obj) {
        if (bd.existsById(obj.getCodigo())) {
            if (obj.getOpcoes() != null) {
                for (OpcaoProduto opcao : obj.getOpcoes()) {
                    opcao.setProduto(obj);
                }
            }

            bd.save(obj);
            return "Produto alterado com sucesso!";
        } else {
            return "Produto não existe!";
        }
    }

    @GetMapping("/api/produto/{codigo}")
    public Produto carregar(@PathVariable("codigo") int codigo) {
        if (bd.existsById(codigo)) {
            return bd.findById(codigo).get();
        } else {
            return new Produto();
        }
    }

    @DeleteMapping("/api/produto/{codigo}")
    public String remover(@PathVariable("codigo") int codigo) {
        if (bd.existsById(codigo)) {
            bd.deleteById(codigo);
            return "Registro removido com sucesso!";
        } else {
            return "Registro não existe!";
        }
    }

    @GetMapping("/api/produto/vitrine")
    public List<Produto> carregarVitrine() {
        return bd.carregarVitrine();
    }

    @GetMapping("/api/produto/busca/{termo}")
    public List<Produto> buscarProdutos(@PathVariable("termo") String termo) {
        return bd.fazerBuscar("%" + termo + "%");
    }

    @PostMapping("/api/produto/lote")
    public String gravarLote(@RequestBody List<Produto> produtos) {

        if (bd.count() > 0) {
            return "Já existem produtos cadastrados!";
        }

        for (Produto produto : produtos) {

            produto.setCodigo(0);

            if (produto.getOpcoes() != null) {
                for (OpcaoProduto opcao : produto.getOpcoes()) {
                    opcao.setProduto(produto);
                }
            }
        }

        bd.saveAll(produtos);

        return "Produtos cadastrados com sucesso!";
    }
}
