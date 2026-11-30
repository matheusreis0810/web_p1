package com.fatec.web_p1;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface OpcaoProdutoRepository extends JpaRepository<OpcaoProduto, Integer> {

}