-- Estrutura Relacional do Banco de Dados - Elo Solidário (Sprint 2 & Sprint 3)
CREATE TABLE CATEGORIA (
  id_categoria INT PRIMARY KEY AUTO_INCREMENT,
  nome VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE DOADOR_CONTATO (
  id_responsavel INT PRIMARY KEY AUTO_INCREMENT,
  nome_responsavel VARCHAR(100) NOT NULL,
  whatsapp VARCHAR(20) NOT NULL,
  tipo_perfil VARCHAR(30) DEFAULT 'Morador'
);

CREATE TABLE DOACAO (
  id_doacao INT PRIMARY KEY AUTO_INCREMENT,
  titulo VARCHAR(80) NOT NULL,
  descricao TEXT NOT NULL,
  localizacao VARCHAR(100) NOT NULL,
  status_disponibilidade VARCHAR(20) NOT NULL DEFAULT 'Disponível',
  data_publicacao DATE NOT NULL,
  id_categoria INT NOT NULL,
  id_responsavel INT NOT NULL,
  FOREIGN KEY (id_categoria) REFERENCES CATEGORIA(id_categoria),
  FOREIGN KEY (id_responsavel) REFERENCES DOADOR_CONTATO(id_responsavel)
);

INSERT INTO CATEGORIA (nome) VALUES ('Roupas'), ('Alimentos'), ('Higiene Pessoal');
