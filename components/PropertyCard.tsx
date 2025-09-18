'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { Bed, Bath, Users, Waves } from 'lucide-react'
import { Imovel } from '@/lib/supabase'
import { formatPrice } from '@/lib/utils'

interface PropertyCardProps {
  property: Imovel
  featured?: boolean
}

export function PropertyCard({ property, featured = false }: PropertyCardProps) {
  return (
    <Card className={`overflow-hidden transition-all duration-300 hover:shadow-lg ${featured ? 'ring-2 ring-blue-500' : ''}`}>
      <div className="relative">
        {featured && (
          <Badge className="absolute top-2 left-2 z-10 bg-blue-500">
            Destaque
          </Badge>
        )}
        <Carousel className="w-full">
          <CarouselContent>
            {property.imagens.map((image, index) => (
              <CarouselItem key={index}>
                <div className="relative h-48 w-full">
                  <Image
                    src={image}
                    alt={`${property.titulo} - Imagem ${index + 1}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          {property.imagens.length > 1 && (
            <>
              <CarouselPrevious className="left-2" />
              <CarouselNext className="right-2" />
            </>
          )}
        </Carousel>
      </div>
      
      <CardContent className="p-4">
        <div className="space-y-3">
          <div>
            <h3 className="font-semibold text-lg text-gray-900 line-clamp-1">
              {property.titulo}
            </h3>
            <p className="text-sm text-gray-600">
              Código: {property.codigo} • {property.localizacao}
            </p>
          </div>
          
          <div className="mb-3">
            <p className="text-2xl font-bold text-blue-600">
              {formatPrice(property.preco, property.pretensao)}
            </p>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="text-xs">
              {property.pretensao}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {property.tipo}
            </Badge>
          </div>
          
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <Bed className="h-4 w-4" />
              {property.quartos}
            </div>
            <div className="flex items-center gap-1">
              <Bath className="h-4 w-4" />
              {property.suites}
            </div>
            <div className="flex items-center gap-1">
              <Users className="h-4 w-4" />
              {property.hospedes}
            </div>
            {property.piscina && (
              <div className="flex items-center gap-1">
                <Waves className="h-4 w-4 text-blue-500" />
              </div>
            )}
          </div>
          
          <p className="text-sm text-gray-700 line-clamp-2 h-[40px]">
            {property.descricao}
          </p>
          
          <Link href={`/imovel/${property.id}`} className="block w-full">
            <Button className="w-full">Ver Detalhes</Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}