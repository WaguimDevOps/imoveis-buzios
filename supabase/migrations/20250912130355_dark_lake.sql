/*
  # Setup completo do banco de imóveis

  1. Nova Tabela
    - `imoveis`
      - `id` (uuid, chave primária)
      - `titulo` (texto, título do imóvel)
      - `codigo` (texto único, código do imóvel)
      - `localizacao` (texto, bairro/cidade)
      - `pretensao` (texto, tipo de negociação)
      - `tipo` (texto, tipo do imóvel)
      - `quartos` (inteiro, quantidade de quartos)
      - `suites` (inteiro, quantidade de suítes)
      - `hospedes` (inteiro, capacidade máxima)
      - `piscina` (boolean, se tem piscina)
      - `descricao` (texto, descrição detalhada)
      - `destaque` (boolean, se aparece em destaque)
      - `imagens` (array de textos, URLs das imagens)
      - `created_at` (timestamp, data de criação)

  2. Segurança
    - Ativa RLS na tabela `imoveis`
    - Política para leitura pública
    - Política para admin autenticado fazer CRUD

  3. Dados de Exemplo
    - Insere alguns imóveis de exemplo para demonstração
*/

-- Criar tabela de imóveis
CREATE TABLE IF NOT EXISTS imoveis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  codigo text UNIQUE NOT NULL,
  localizacao text NOT NULL,
  pretensao text NOT NULL CHECK (pretensao IN ('Comprar', 'Alugar', 'Temporada')),
  tipo text NOT NULL CHECK (tipo IN ('Apartamento', 'Casa', 'Casa na Praia')),
  quartos integer NOT NULL DEFAULT 0,
  suites integer NOT NULL DEFAULT 0,
  hospedes integer NOT NULL DEFAULT 1,
  piscina boolean NOT NULL DEFAULT false,
  descricao text NOT NULL DEFAULT '',
  destaque boolean NOT NULL DEFAULT false,
  imagens text[] NOT NULL DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

-- Ativar Row Level Security
ALTER TABLE imoveis ENABLE ROW LEVEL SECURITY;

-- Política para leitura pública dos imóveis
CREATE POLICY "Qualquer pessoa pode ler imóveis"
  ON imoveis
  FOR SELECT
  TO public
  USING (true);

-- Política para admin autenticado fazer operações CRUD
CREATE POLICY "Admin pode fazer CRUD"
  ON imoveis
  FOR ALL
  TO authenticated
  USING (true);

-- Inserir dados de exemplo
INSERT INTO imoveis (titulo, codigo, localizacao, pretensao, tipo, quartos, suites, hospedes, piscina, descricao, destaque, imagens) VALUES
  (
    'Apartamento Luxuoso Vista Mar', 
    'AP001', 
    'Copacabana', 
    'Temporada', 
    'Apartamento', 
    2, 
    1, 
    4, 
    false, 
    'Apartamento com vista espetacular para o mar, totalmente mobiliado e equipado. Localizado no coração de Copacabana, próximo a restaurantes e pontos turísticos.', 
    true, 
    '{"https://images.pexels.com/photos/1643383/pexels-photo-1643383.jpeg", "https://images.pexels.com/photos/2121121/pexels-photo-2121121.jpeg"}'
  ),
  (
    'Casa Ampla com Piscina', 
    'CS002', 
    'Barra da Tijuca', 
    'Alugar', 
    'Casa', 
    4, 
    2, 
    8, 
    true, 
    'Casa espaçosa com piscina, jardim e churrasqueira. Ideal para famílias grandes. 4 quartos sendo 2 suítes, sala ampla e cozinha gourmet.', 
    true, 
    '{"https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg", "https://images.pexels.com/photos/1396132/pexels-photo-1396132.jpeg"}'
  ),
  (
    'Casa na Praia Paradisíaca', 
    'CB003', 
    'Búzios', 
    'Temporada', 
    'Casa na Praia', 
    3, 
    2, 
    6, 
    true, 
    'Casa de praia com acesso direto à areia. Vista panorâmica do mar, piscina privativa e deck para relaxar. Perfeita para férias inesquecíveis.', 
    true, 
    '{"https://images.pexels.com/photos/2102587/pexels-photo-2102587.jpeg", "https://images.pexels.com/photos/2598024/pexels-photo-2598024.jpeg"}'
  ),
  (
    'Apartamento Centro da Cidade', 
    'AP004', 
    'Centro', 
    'Comprar', 
    'Apartamento', 
    3, 
    1, 
    6, 
    false, 
    'Apartamento no centro da cidade, próximo ao comércio e transporte público. 3 quartos, 1 suíte, sala de estar e jantar integradas.', 
    false, 
    '{"https://images.pexels.com/photos/1457842/pexels-photo-1457842.jpeg"}'
  ),
  (
    'Casa Familiar Confortável', 
    'CS005', 
    'Tijuca', 
    'Alugar', 
    'Casa', 
    3, 
    1, 
    6, 
    false, 
    'Casa térrea com 3 quartos, 1 suíte, sala ampla, cozinha e área de serviço. Quintal com área gourmet e garagem para 2 carros.', 
    false, 
    '{"https://images.pexels.com/photos/1396132/pexels-photo-1396132.jpeg"}'
  );