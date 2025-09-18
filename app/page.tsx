'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import { SearchForm } from '@/components/SearchForm'
import { PropertyCard } from '@/components/PropertyCard'
import { supabase, Imovel } from '@/lib/supabase'

export default function Home() {
  const [properties, setProperties] = useState<Imovel[]>([])
  const [filteredProperties, setFilteredProperties] = useState<Imovel[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProperties()
  }, [])

  const fetchProperties = async () => {
    try {
      const { data, error } = await supabase
        .from('imoveis')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      
      setProperties(data || [])
      setFilteredProperties(data || [])
    } catch (error) {
      console.error('Error fetching properties:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (filters: { pretensao: string; busca: string; tipo: string }) => {
    let filtered = [...properties]

    if (filters.pretensao) {
      filtered = filtered.filter(prop => prop.pretensao === filters.pretensao)
    }

    if (filters.busca) {
      const search = filters.busca.toLowerCase()
      filtered = filtered.filter(prop => 
        prop.titulo.toLowerCase().includes(search) ||
        prop.localizacao.toLowerCase().includes(search) ||
        prop.codigo.toLowerCase().includes(search)
      )
    }

    if (filters.tipo) {
      filtered = filtered.filter(prop => prop.tipo === filters.tipo)
    }

    setFilteredProperties(filtered)
  }

  const featuredProperties = filteredProperties.filter(prop => prop.destaque)
  const otherProperties = filteredProperties.filter(prop => !prop.destaque)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Carregando...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Banner */}
      <div className="relative h-screen flex items-center justify-center">
        <div className="absolute inset-0 z-0">
          <Image
            src="https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg"
            alt="Banner Principal"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-black/40" />
        </div>
        
        <div className="relative z-10 w-full max-w-6xl mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
              Encontre seu Imóvel dos Sonhos
            </h1>
            <p className="text-xl md:text-2xl text-white/90">
              Compre, alugue ou passe suas férias no lugar perfeito
            </p>
          </div>
          
          <SearchForm onSearch={handleSearch} />
        </div>
      </div>

      {/* Property Listings */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        {/* Featured Properties */}
        {featuredProperties.length > 0 && (
          <section className="mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-8">
              Mais Procurados
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  featured
                />
              ))}
            </div>
          </section>
        )}

        {/* Other Properties */}
        {otherProperties.length > 0 && (
          <section>
            <h2 className="text-3xl font-bold text-gray-900 mb-8">
              Outros Imóveis
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {otherProperties.map((property) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                />
              ))}
            </div>
          </section>
        )}

        {filteredProperties.length === 0 && (
          <div className="text-center py-16">
            <h3 className="text-xl font-medium text-gray-600 mb-2">
              Nenhum imóvel encontrado
            </h3>
            <p className="text-gray-500">
              Tente ajustar os filtros de busca para encontrar mais opções.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}