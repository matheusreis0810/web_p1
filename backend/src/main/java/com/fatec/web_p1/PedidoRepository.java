package com.fatec.web_p1;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface PedidoRepository extends JpaRepository<Pedido, Integer> {

    @Query(value = "SELECT * FROM pedido WHERE email = :email ORDER BY data_pedido DESC",
           nativeQuery = true)
    public List<Pedido> listarPorCliente(@Param("email") String email);
}