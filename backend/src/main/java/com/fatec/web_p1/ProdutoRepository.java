package com.fatec.web_p1;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ProdutoRepository extends JpaRepository<Produto, Integer> {

    @Query(value = "SELECT * FROM produto WHERE destaque > 0 AND estoque > 0 ORDER BY destaque",
           nativeQuery = true)
    public List<Produto> carregarVitrine();

    @Query(value = "SELECT * FROM produto WHERE nome LIKE :termo OR descritivo LIKE :termo ORDER BY destaque",
           nativeQuery = true)
    public List<Produto> fazerBuscar(@Param("termo") String termo);
}