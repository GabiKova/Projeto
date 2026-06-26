CREATE DATABASE IF NOT EXISTS catalogo_champagnes_db;
USE catalogo_champagnes_db;

CREATE TABLE IF NOT EXISTS champagnes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(200) NOT NULL,
  marca VARCHAR(200) NOT NULL,
  tipo VARCHAR(100) NOT NULL,
  ano INT NOT NULL,
  preco DECIMAL(10,2) NOT NULL,
  -- Guarda a imagem escolhida pelo cliente.
  imagem LONGTEXT NULL,
  favorito BOOLEAN DEFAULT false
);

INSERT INTO champagnes (nome, marca, tipo, ano, preco, favorito)
VALUES
("Brut Imperial", "Moet & Chandon", "Brut", 2018, 49.90, false),
("Yellow Label", "Veuve Clicquot", "Brut", 2019, 54.50, true),
("Dom Perignon Vintage", "Dom Perignon", "Vintage Brut", 2013, 249.90, true),
("La Grande Dame", "Veuve Clicquot", "Brut", 2015, 189.90, false),
("Special Cuvee", "Bollinger", "Brut", 2020, 79.90, false),
("R de Ruinart", "Ruinart", "Brut", 2019, 74.90, false),
("Blanc de Blancs", "Ruinart", "Blanc de Blancs", 2018, 99.90, true),
("Collection 244", "Louis Roederer", "Brut", 2021, 69.90, false),
("Cristal", "Louis Roederer", "Prestige Cuvee", 2015, 329.90, true),
("Black Label Brut", "Lanson", "Brut", 2020, 59.90, false),
("Cuvee Rose", "Laurent-Perrier", "Rose", 2019, 119.90, false),
("Grand Siecle", "Laurent-Perrier", "Prestige Cuvee", 2014, 229.90, true),
("Brut Reserve", "Pol Roger", "Brut", 2020, 64.90, false),
("Belle Epoque", "Perrier-Jouet", "Brut", 2014, 219.90, true),
("Mumm Grand Cordon", "G.H. Mumm", "Brut", 2020, 49.90, false);
