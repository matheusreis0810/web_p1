package com.fatec.web_p1;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@CrossOrigin(origins = "*")
public class ClienteController {

    @Autowired
    ClienteRepository bd;

    @GetMapping("/api/cliente/{codigo}")
    public Cliente retorna(@PathVariable("codigo") int codigo) {
        if (bd.existsById(codigo)) {
            return bd.findById(codigo).get();
        } else {
            return new Cliente();
        }
    }

    @PostMapping("/api/cliente")
    public Cliente gravar(@RequestBody Cliente obj) {
        obj.setAtivo(1);
        bd.save(obj);
        return obj;
    }

    @PutMapping("/api/cliente")
    public Cliente alterar(@RequestBody Cliente obj) {
        if (bd.existsById(obj.getCodigo())) {
            bd.save(obj);
            return obj;
        } else {
            return new Cliente();
        }
    }

    @DeleteMapping("/api/cliente/{codigo}")
    public String apagar(@PathVariable("codigo") int codigo) {
        bd.deleteById(codigo);
        return "Cliente removido com sucesso!";
    }

    @PostMapping("/api/cliente/login")
    public Cliente fazerLogin(@RequestBody Cliente obj) {
        Optional<Cliente> cliente = bd.fazerLogin(obj.getEmail(), obj.getSenha());

        if (cliente.isPresent()) {
            return cliente.get();
        } else {
            return new Cliente();
        }
    }

    @PatchMapping("/api/cliente/resetarSenha")
    public String resetarSenha(@RequestBody Cliente obj) {
        String senhaTemp = "Senha1234";
        int alterados = bd.resetarSenha(senhaTemp, obj.getEmail());

        if (alterados > 0) {
            return "Senha temporária definida!";
        } else {
            return "E-mail não encontrado!";
        }
    }

    @PatchMapping("/api/cliente/alterarSenha")
    public String alterarSenha(@RequestBody Cliente obj) {
        int alterados = bd.alterarSenha(
            obj.getSenha(),
            obj.getCpf(),
            obj.getEmail()
        );

        if (alterados > 0) {
            return "Senha alterada com sucesso!";
        } else {
            return "Não foi possível alterar a senha!";
        }
    }
}