package com.fatec.web_p1;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/opcao-produto")
@CrossOrigin(origins = "*")
public class OpcaoProdutoController {

    @Autowired
    private OpcaoProdutoRepository repository;

    @GetMapping
    public List<OpcaoProduto> listar() {
        return repository.findAll();
    }

    @PostMapping
    public OpcaoProduto cadastrar(@RequestBody OpcaoProduto obj) {
        return repository.save(obj);
    }
}