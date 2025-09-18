'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import { Search } from 'lucide-react'

interface SearchFormProps {
  onSearch: (filters: {
    pretensao: string
    busca: string
    tipo: string
  }) => void
}

export function SearchForm({ onSearch }: SearchFormProps) {
  const [pretensao, setPretensao] = useState('')
  const [busca, setBusca] = useState('')
  const [tipo, setTipo] = useState('')

  const handleSearch = () => {
    onSearch({ pretensao, busca, tipo })
  }

  return (
    <Card className="bg-white/95 backdrop-blur-sm shadow-lg">
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Pretensão
            </label>
            <Select value={pretensao} onValueChange={setPretensao}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Comprar">Comprar</SelectItem>
                <SelectItem value="Alugar">Alugar</SelectItem>
                <SelectItem value="Temporada">Temporada</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Buscar por
            </label>
            <Input
              placeholder="Nome, bairro ou código"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-700">
              Tipo de imóvel
            </label>
            <Select value={tipo} onValueChange={setTipo}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Apartamento">Apartamento</SelectItem>
                <SelectItem value="Casa">Casa</SelectItem>
                <SelectItem value="Casa na Praia">Casa na Praia</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button onClick={handleSearch} className="h-10">
            <Search className="h-4 w-4 mr-2" />
            Buscar
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}