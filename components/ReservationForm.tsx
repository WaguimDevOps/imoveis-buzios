'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Calendar as CalendarIcon, MessageSquare } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Imovel } from '@/lib/supabase'

interface ReservationFormProps {
  property: Imovel
}

export function ReservationForm({ property }: ReservationFormProps) {
  const [checkIn, setCheckIn] = useState<Date>()
  const [checkOut, setCheckOut] = useState<Date>()
  const [guests, setGuests] = useState(1)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')

  const handleReservation = () => {
    const message = `Olá! Gostaria de fazer uma reserva:

*Imóvel:* ${property.titulo}
*Código:* ${property.codigo}
*Localização:* ${property.localizacao}
*Tipo:* ${property.tipo}

*Dados da Reserva:*
${checkIn ? `Check-in: ${format(checkIn, 'dd/MM/yyyy', { locale: ptBR })}` : ''}
${checkOut ? `Check-out: ${format(checkOut, 'dd/MM/yyyy', { locale: ptBR })}` : ''}
Hóspedes: ${guests}

*Dados do Cliente:*
Nome: ${name}
Telefone: ${phone}

Aguardo retorno. Obrigado!`

    const whatsappUrl = `https://wa.me/5516991314804?text=${encodeURIComponent(message)}`
    window.open(whatsappUrl, '_blank')
  }

  const isFormValid = checkIn && checkOut && name && phone

  return (
    <Card className="sticky top-4">
      <CardHeader>
        <CardTitle className="text-lg">Fazer Reserva</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-2">
            <Label htmlFor="checkin">Check-in</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id="checkin"
                  variant="outline"
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !checkIn && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {checkIn ? format(checkIn, 'dd/MM/yyyy', { locale: ptBR }) : 'Selecione a data'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={checkIn}
                  onSelect={setCheckIn}
                  disabled={(date) => date < new Date()}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label htmlFor="checkout">Check-out</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id="checkout"
                  variant="outline"
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !checkOut && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {checkOut ? format(checkOut, 'dd/MM/yyyy', { locale: ptBR }) : 'Selecione a data'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={checkOut}
                  onSelect={setCheckOut}
                  disabled={(date: Date) => date < new Date() || (checkIn ? date <= checkIn : false)}

                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label htmlFor="guests">Quantidade de Hóspedes</Label>
            <Input
              id="guests"
              type="number"
              min="1"
              max={property.hospedes}
              value={guests}
              onChange={(e) => setGuests(parseInt(e.target.value))}
            />
            <p className="text-xs text-gray-500">
              Máximo: {property.hospedes} hóspedes
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Nome Completo</Label>
            <Input
              id="name"
              placeholder="Seu nome completo"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Telefone</Label>
            <Input
              id="phone"
              placeholder="(11) 99999-9999"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
        </div>

        <Button 
          className="w-full bg-green-600 hover:bg-green-700" 
          onClick={handleReservation}
          disabled={!isFormValid}
        >
          <MessageSquare className="mr-2 h-4 w-4" />
          Reservar pelo WhatsApp
        </Button>
      </CardContent>
    </Card>
  )
}