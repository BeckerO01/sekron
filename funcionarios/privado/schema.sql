-- Banco da área do funcionário (MySQL / MariaDB).
-- O sistema cria estas tabelas sozinho no primeiro acesso. Este arquivo serve
-- para conferência ou para importar manualmente pelo phpMyAdmin.

CREATE TABLE IF NOT EXISTS usuarios (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  cpf CHAR(11) NOT NULL UNIQUE,
  nome VARCHAR(120) NOT NULL,
  area VARCHAR(20) NOT NULL DEFAULT 'geral',
  senha_hash VARCHAR(255) NOT NULL,
  trocar_senha TINYINT(1) NOT NULL DEFAULT 1,
  email VARCHAR(160) NOT NULL DEFAULT '',
  telefone VARCHAR(20) NOT NULL DEFAULT '',
  admin TINYINT(1) NOT NULL DEFAULT 0,
  dono TINYINT(1) NOT NULL DEFAULT 0,
  ativo TINYINT(1) NOT NULL DEFAULT 1,
  tentativas INT UNSIGNED NOT NULL DEFAULT 0,
  bloqueado_ate DATETIME NULL,
  provisoria_ate DATETIME NULL,
  ultimo_acesso DATETIME NULL,
  criado_em DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tutoriais (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  area VARCHAR(20) NOT NULL,
  ordem INT UNSIGNED NOT NULL DEFAULT 1,
  titulo VARCHAR(160) NOT NULL,
  resumo VARCHAR(255) NOT NULL DEFAULT '',
  youtube VARCHAR(20) NOT NULL DEFAULT '',
  minutos INT UNSIGNED NOT NULL DEFAULT 5,
  texto MEDIUMTEXT NOT NULL,
  ativo TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS progresso (
  usuario_id INT UNSIGNED NOT NULL,
  tutorial_id INT UNSIGNED NOT NULL,
  concluido_em DATETIME NOT NULL,
  PRIMARY KEY (usuario_id, tutorial_id),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  FOREIGN KEY (tutorial_id) REFERENCES tutoriais(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Códigos de recuperação de senha (enviados ao e-mail de cada pessoa)
CREATE TABLE IF NOT EXISTS redefinicoes (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NOT NULL,
  codigo_hash VARCHAR(255) NOT NULL,
  expira_em DATETIME NOT NULL,
  tentativas INT UNSIGNED NOT NULL DEFAULT 0,
  usado TINYINT(1) NOT NULL DEFAULT 0,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Confirmação do e-mail no primeiro acesso (código enviado ao e-mail informado)
CREATE TABLE IF NOT EXISTS confirmacoes_email (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NOT NULL,
  email VARCHAR(160) NOT NULL,
  codigo_hash VARCHAR(255) NOT NULL,
  criado_em DATETIME NOT NULL,
  expira_em DATETIME NOT NULL,
  tentativas INT UNSIGNED NOT NULL DEFAULT 0,
  usado TINYINT(1) NOT NULL DEFAULT 0,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Configurações gerais (ex.: WhatsApp de suporte que aparece para os funcionários)
CREATE TABLE IF NOT EXISTS config (
  chave VARCHAR(40) NOT NULL PRIMARY KEY,
  valor VARCHAR(255) NOT NULL DEFAULT ''
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Limite de tentativas (por CPF e por IP): 10 erros em 10 min bloqueia; cada bloqueio dobra
CREATE TABLE IF NOT EXISTS limites (
  chave VARCHAR(80) NOT NULL PRIMARY KEY,
  falhas INT UNSIGNED NOT NULL DEFAULT 0,
  inicio DATETIME NOT NULL,
  nivel INT UNSIGNED NOT NULL DEFAULT 0,
  bloqueado_ate DATETIME NULL,
  atualizado DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Registro de logins (certos, errados e suspeitos), guardado por 90 dias
CREATE TABLE IF NOT EXISTS acessos (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  usuario_id INT UNSIGNED NULL,
  cpf CHAR(11) NOT NULL DEFAULT '',
  ip VARCHAR(45) NOT NULL,
  navegador VARCHAR(255) NOT NULL DEFAULT '',
  resultado VARCHAR(20) NOT NULL,
  suspeito TINYINT(1) NOT NULL DEFAULT 0,
  motivo VARCHAR(255) NOT NULL DEFAULT '',
  criado_em DATETIME NOT NULL,
  INDEX idx_usuario (usuario_id, resultado),
  INDEX idx_data (criado_em)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Controle para não mandar alerta repetido
CREATE TABLE IF NOT EXISTS alertas (
  chave VARCHAR(120) NOT NULL PRIMARY KEY,
  enviado_em DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
