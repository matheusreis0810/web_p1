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
public class PedidoController {

    @Autowired
    PedidoRepository bd;

    @GetMapping("/api/pedido/{codigo}")
    public Pedido retorna(@PathVariable("codigo") int codigo) {
        if (bd.existsById(codigo)) {
            return bd.findById(codigo).get();
        } else {
            return new Pedido();
        }
    }

    @PostMapping("/api/pedido")
    public String gravar(@RequestBody Pedido obj) {
        for (ItemPedido item : obj.getItens()) {
            item.setPedido(obj);
        }

        bd.save(obj);
        return "Pedido gravado com sucesso! " + obj.getCodigoPedido();
    }

    @PutMapping("/api/pedido")
    public String alterar(@RequestBody Pedido obj) {
        if (bd.existsById(obj.getCodigoPedido())) {
            for (ItemPedido item : obj.getItens()) {
                item.setPedido(obj);
            }

            bd.save(obj);
            return "Pedido alterado com sucesso!";
        } else {
            return "Pedido não encontrado!";
        }
    }

    @DeleteMapping("/api/pedido/{codigo}")
    public String apagar(@PathVariable("codigo") int codigo) {
        if (bd.existsById(codigo)) {
            bd.deleteById(codigo);
            return "Pedido removido com sucesso!";
        } else {
            return "Pedido não encontrado!";
        }
    }

    @GetMapping("/api/pedido/cliente/{email}")
    public List<Pedido> listarPorCliente(@PathVariable("email") String email) {
        return bd.listarPorCliente(email);
    }
}