'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { ImageUpload } from '@/components/ImageUpload'
import { Trash2, Edit, Plus, LogOut } from 'lucide-react'
import { supabase, Imovel } from '@/lib/supabase'
import { toast } from 'sonner'

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)
  const [properties, setProperties] = useState<Imovel[]>([])
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProperty, setEditingProperty] = useState<Imovel | null>(null)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [precoFormatado, setPrecoFormatado] = useState('')

  // Form fields
  const [formData, setFormData] = useState({
    titulo: '',
    codigo: '',
    localizacao: '',
    pretensao: 'Comprar',
    tipo: 'Apartamento',
    quartos: 0,
    suites: 0,
    hospedes: 1,
    piscina: false,
    descricao: '',
    destaque: false,
    preco: 0,
    imagens: [] as string[]
  })

  // Função para formatar valor como moeda
  const formatCurrency = (value: string): string => {
    // Remove tudo que não é número
    const numbers = value.replace(/\D/g, '')
    
    // Converte para número e divide por 100 para ter os centavos
    const amount = parseFloat(numbers) / 100
    
    // Se for 0 ou NaN, retorna string vazia
    if (isNaN(amount) || amount === 0) return ''
    
    // Formata como moeda brasileira
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount)
  }

  // Função para converter string formatada para número
  const parseCurrency = (value: string): number => {
    // Remove tudo que não é número
    const numbers = value.replace(/\D/g, '')
    if (!numbers) return 0

    // Converte para número e divide por 100 para ter os centavos
    const amount = parseFloat(numbers) / 100

    return isNaN(amount) ? 0 : amount
  }

  // Handler para mudança no campo de preço
  const handlePrecoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    const formatted = formatCurrency(value)
    setPrecoFormatado(formatted)
    
    // Atualiza o valor numérico no formData
    const numericValue = parseCurrency(formatted)
    setFormData(prev => ({ ...prev, preco: numericValue }))
  }

  useEffect(() => {
    // Verificar se já está autenticado no localStorage
    const authStatus = localStorage.getItem('admin_authenticated')
    if (authStatus === 'true') {
      setIsAuthenticated(true)
      fetchProperties()
    }
    setLoading(false)
  }, [])

  // Atualiza o preço formatado quando editar um imóvel
  useEffect(() => {
    if (formData.preco > 0) {
      setPrecoFormatado(new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(formData.preco))
    } else {
      setPrecoFormatado('')
    }
  }, [formData.preco])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      const { data, error } = await supabase
        .from('admin_users')
        .select('*')
        .eq('username', username)
        .eq('password', password)
        .single()

      if (error || !data) {
        throw new Error('Usuário ou senha incorretos')
      }
      
      // Salvar estado de autenticação
      localStorage.setItem('admin_authenticated', 'true')
      setIsAuthenticated(true)
      fetchProperties()
      toast.success('Login realizado com sucesso!')
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  const handleLogout = async () => {
    localStorage.removeItem('admin_authenticated')
    setIsAuthenticated(false)
  }

  const fetchProperties = async () => {
    try {
      const { data, error } = await supabase
        .from('imoveis')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setProperties(data || [])
    } catch (error: any) {
      toast.error('Erro ao carregar imóveis: ' + error.message)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      if (editingProperty) {
        // Update
        const { error } = await supabase
          .from('imoveis')
          .update(formData)
          .eq('id', editingProperty.id)

        if (error) throw error
        toast.success('Imóvel atualizado com sucesso!')
      } else {
        // Create
        const { error } = await supabase
          .from('imoveis')
          .insert([formData])

        if (error) throw error
        toast.success('Imóvel criado com sucesso!')
      }

      setIsFormOpen(false)
      setEditingProperty(null)
      resetForm()
      fetchProperties()
    } catch (error: any) {
      toast.error(error.message)
    }
  }

  const handleEdit = (property: Imovel) => {
    setEditingProperty(property)
    setFormData({
      titulo: property.titulo,
      codigo: property.codigo,
      localizacao: property.localizacao,
      pretensao: property.pretensao,
      tipo: property.tipo,
      quartos: property.quartos,
      suites: property.suites,
      hospedes: property.hospedes,
      piscina: property.piscina,
      descricao: property.descricao,
      destaque: property.destaque,
      preco: property.preco,
      imagens: property.imagens
    })
    setIsFormOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este imóvel?')) {
      try {
        const { error } = await supabase
          .from('imoveis')
          .delete()
          .eq('id', id)

        if (error) throw error
        toast.success('Imóvel excluído com sucesso!')
        fetchProperties()
      } catch (error: any) {
        toast.error(error.message)
      }
    }
  }

  const resetForm = () => {
    setFormData({
      titulo: '',
      codigo: '',
      localizacao: '',
      pretensao: 'Comprar',
      tipo: 'Apartamento',
      quartos: 0,
      suites: 0,
      hospedes: 1,
      piscina: false,
      descricao: '',
      destaque: false,
      preco: 0,
      imagens: []
    })
    setPrecoFormatado('')
  }


  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Carregando...</div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-center">🏠 Admin Login</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label htmlFor="username">Usuário</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="password">Senha</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="admin123"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full">
                Entrar
              </Button>
              <div className="text-center text-sm text-gray-500 mt-4">
                <p>Usuário: <code className="bg-gray-100 px-1 rounded">admin</code></p>
                <p>Senha: <code className="bg-gray-100 px-1 rounded">admin123</code></p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">🏠 Admin - Gerenciar Imóveis</h1>
            <p className="text-gray-600 mt-1">Bem-vindo ao painel administrativo</p>
          </div>
          <div className="flex gap-4">
            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
              <DialogTrigger asChild>
                <Button onClick={resetForm}>
                  <Plus className="mr-2 h-4 w-4" />
                  Adicionar Imóvel
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>
                    {editingProperty ? 'Editar' : 'Adicionar'} Imóvel
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="titulo">Título</Label>
                      <Input
                        id="titulo"
                        value={formData.titulo}
                        onChange={(e) => setFormData(prev => ({ ...prev, titulo: e.target.value }))}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="codigo">Código</Label>
                      <Input
                        id="codigo"
                        value={formData.codigo}
                        onChange={(e) => setFormData(prev => ({ ...prev, codigo: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="localizacao">Localização</Label>
                    <Input
                      id="localizacao"
                      value={formData.localizacao}
                      onChange={(e) => setFormData(prev => ({ ...prev, localizacao: e.target.value }))}
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Pretensão</Label>
                      <Select value={formData.pretensao} onValueChange={(value) => setFormData(prev => ({ ...prev, pretensao: value as any }))}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Comprar">Comprar</SelectItem>
                          <SelectItem value="Alugar">Alugar</SelectItem>
                          <SelectItem value="Temporada">Temporada</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Tipo</Label>
                      <Select value={formData.tipo} onValueChange={(value) => setFormData(prev => ({ ...prev, tipo: value as any }))}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Apartamento">Apartamento</SelectItem>
                          <SelectItem value="Casa">Casa</SelectItem>
                          <SelectItem value="Casa na Praia">Casa na Praia</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="preco">Preço</Label>
                    <Input
                      id="preco"
                      type="text"
                      value={precoFormatado}
                      onChange={handlePrecoChange}
                      placeholder="R$ 0,00"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      {formData.pretensao === 'Comprar' && 'Valor total do imóvel'}
                      {formData.pretensao === 'Alugar' && 'Valor mensal do aluguel'}
                      {formData.pretensao === 'Temporada' && 'Valor da diária'}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="quartos">Quartos</Label>
                      <Input
                        id="quartos"
                        type="number"
                        min="0"
                        value={formData.quartos}
                        onChange={(e) => setFormData(prev => ({ ...prev, quartos: parseInt(e.target.value) }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="suites">Suítes</Label>
                      <Input
                        id="suites"
                        type="number"
                        min="0"
                        value={formData.suites}
                        onChange={(e) => setFormData(prev => ({ ...prev, suites: parseInt(e.target.value) }))}
                      />
                    </div>
                    <div>
                      <Label htmlFor="hospedes">Hóspedes</Label>
                      <Input
                        id="hospedes"
                        type="number"
                        min="1"
                        value={formData.hospedes}
                        onChange={(e) => setFormData(prev => ({ ...prev, hospedes: parseInt(e.target.value) }))}
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="piscina"
                        checked={formData.piscina}
                        onCheckedChange={(checked) => setFormData(prev => ({ ...prev, piscina: checked as boolean }))}
                      />
                      <Label htmlFor="piscina">Tem piscina</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="destaque"
                        checked={formData.destaque}
                        onCheckedChange={(checked) => setFormData(prev => ({ ...prev, destaque: checked as boolean }))}
                      />
                      <Label htmlFor="destaque">Destaque</Label>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="descricao">Descrição</Label>
                    <Textarea
                      id="descricao"
                      rows={4}
                      value={formData.descricao}
                      onChange={(e) => setFormData(prev => ({ ...prev, descricao: e.target.value }))}
                      required
                    />
                  </div>

                  <ImageUpload
                    images={formData.imagens}
                    onImagesChange={(images) => setFormData(prev => ({ ...prev, imagens: images }))}
                    propertyCode={formData.codigo || 'temp'}
                    maxImages={10}
                  />

                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit">
                      {editingProperty ? 'Atualizar' : 'Criar'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
            <Button variant="outline" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              Sair
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Lista de Imóveis</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Código</TableHead>
                  <TableHead>Título</TableHead>
                  <TableHead>Localização</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Pretensão</TableHead>
                 <TableHead>Preço</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {properties.map((property) => (
                  <TableRow key={property.id}>
                    <TableCell className="font-medium">{property.codigo}</TableCell>
                    <TableCell>{property.titulo}</TableCell>
                    <TableCell>{property.localizacao}</TableCell>
                    <TableCell>{property.tipo}</TableCell>
                    <TableCell>{property.pretensao}</TableCell>
                   <TableCell className="font-medium text-blue-600">
                     {new Intl.NumberFormat('pt-BR', {
                       style: 'currency',
                       currency: 'BRL',
                       minimumFractionDigits: 0,
                       maximumFractionDigits: 2,
                     }).format(property.preco)}
                   </TableCell>
                    <TableCell>
                      {property.destaque && (
                        <Badge className="bg-blue-500">Destaque</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(property)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(property.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}