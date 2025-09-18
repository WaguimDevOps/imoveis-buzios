import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Imovel = {
  id: string
  titulo: string
  codigo: string
  localizacao: string
  pretensao: 'Comprar' | 'Alugar' | 'Temporada'
  tipo: 'Apartamento' | 'Casa' | 'Casa na Praia'
  quartos: number
  suites: number
  hospedes: number
  piscina: boolean
  descricao: string
  destaque: boolean
  preco: number
  imagens: string[]
  created_at: string
}