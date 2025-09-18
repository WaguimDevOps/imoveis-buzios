'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { ReservationForm } from '@/components/ReservationForm'
import { ArrowLeft, Bed, Bath, Users, Waves, MapPin } from 'lucide-react'
import { supabase, Imovel } from '@/lib/supabase'
import { formatPrice } from '@/lib/utils'

export default function PropertyDetails() {
  const { id } = useParams()
  const [property, setProperty] = useState<Imovel | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) {
      fetchProperty(id as string)
    }
  }, [id])

  const fetchProperty = async (propertyId: string) => {
    try {
      const { data, error } = await supabase
        .from('imoveis')
        .select('*')
        .eq('id', propertyId)
        .single()

      if (error) throw error
      setProperty(data)
    } catch (error) {
      console.error('Error fetching property:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Carregando...</div>
      </div>
    )
  }

  if (!property) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Imóvel não encontrado
          </h2>
          <Link href="/">
            <Button>Voltar ao início</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <Link href="/">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Voltar
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">{property.titulo}</h1>
          <p className="text-gray-600 flex items-center mt-2">
            <MapPin className="h-4 w-4 mr-1" />
            {property.localizacao} • Código: {property.codigo}
          </p>
          <div className="mt-3">
            <p className="text-3xl font-bold text-blue-600">
              {formatPrice(property.preco, property.pretensao)}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Image Gallery */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <Carousel className="w-full">
                <CarouselContent>
                  {property.imagens.map((image, index) => (
                    <CarouselItem key={index}>
                      <div className="relative h-96">
                        <Image
                          src={image}
                          alt={`${property.titulo} - Imagem ${index + 1}`}
                          fill
                          className="object-cover"
                          sizes="(max-width: 1024px) 100vw, 66vw"
                        />
                      </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                {property.imagens.length > 1 && (
                  <>
                    <CarouselPrevious className="left-4" />
                    <CarouselNext className="right-4" />
                  </>
                )}
              </Carousel>
            </div>

            {/* Property Info */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex flex-wrap gap-2 mb-6">
                <Badge variant="outline" className="text-sm">
                  {property.pretensao}
                </Badge>
                <Badge variant="outline" className="text-sm">
                  {property.tipo}
                </Badge>
                {property.destaque && (
                  <Badge className="bg-blue-500">
                    Destaque
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-6">
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mx-auto mb-2">
                    <Bed className="h-6 w-6 text-blue-600" />
                  </div>
                  <p className="text-sm text-gray-600">Quartos</p>
                  <p className="text-xl font-semibold">{property.quartos}</p>
                </div>
                
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mx-auto mb-2">
                    <Bath className="h-6 w-6 text-blue-600" />
                  </div>
                  <p className="text-sm text-gray-600">Suítes</p>
                  <p className="text-xl font-semibold">{property.suites}</p>
                </div>
                
                <div className="text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full mx-auto mb-2">
                    <Users className="h-6 w-6 text-blue-600" />
                  </div>
                  <p className="text-sm text-gray-600">Hóspedes</p>
                  <p className="text-xl font-semibold">{property.hospedes}</p>
                </div>
                
                <div className="text-center">
                  <div className={`flex items-center justify-center w-12 h-12 rounded-full mx-auto mb-2 ${
                    property.piscina ? 'bg-blue-100' : 'bg-gray-100'
                  }`}>
                    <Waves className={`h-6 w-6 ${property.piscina ? 'text-blue-600' : 'text-gray-400'}`} />
                  </div>
                  <p className="text-sm text-gray-600">Piscina</p>
                  <p className="text-xl font-semibold">{property.piscina ? 'Sim' : 'Não'}</p>
                </div>
              </div>

              <div>
                <h3 className="text-xl font-semibold mb-3">Descrição</h3>
                <p className="text-gray-700 leading-relaxed">
                  {property.descricao}
                </p>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <ReservationForm property={property} />
          </div>
        </div>
      </div>
    </div>
  )
}