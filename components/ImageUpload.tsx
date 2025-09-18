'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Upload, X, Image as ImageIcon, Loader2 } from 'lucide-react'
import { uploadImage, deleteImage } from '@/lib/storage'
import { toast } from 'sonner'
import Image from 'next/image'

interface ImageUploadProps {
  images: string[]
  onImagesChange: (images: string[]) => void
  propertyCode: string
  maxImages?: number
}

export function ImageUpload({ 
  images, 
  onImagesChange, 
  propertyCode, 
  maxImages = 10 
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    
    if (images.length + files.length > maxImages) {
      toast.error(`Máximo de ${maxImages} imagens permitidas`)
      return
    }

    setUploading(true)
    const newImages: string[] = []

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        
        // Validar tipo de arquivo
        if (!file.type.startsWith('image/')) {
          toast.error(`${file.name} não é uma imagem válida`)
          continue
        }

        // Validar tamanho (5MB max)
        if (file.size > 5 * 1024 * 1024) {
          toast.error(`${file.name} é muito grande (máx. 5MB)`)
          continue
        }

        const imageUrl = await uploadImage(file, propertyCode)
        newImages.push(imageUrl)
        toast.success(`${file.name} enviada com sucesso`)
      }

      onImagesChange([...images, ...newImages])
    } catch (error: any) {
      toast.error('Erro no upload: ' + error.message)
    } finally {
      setUploading(false)
    }
  }

  const handleRemoveImage = async (imageUrl: string, index: number) => {
    try {
      // Só tenta deletar do storage se for uma URL do Supabase
      if (imageUrl.includes('supabase')) {
        await deleteImage(imageUrl)
      }
      
      const newImages = images.filter((_, i) => i !== index)
      onImagesChange(newImages)
      toast.success('Imagem removida')
    } catch (error: any) {
      toast.error('Erro ao remover imagem: ' + error.message)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    handleFileSelect(e.dataTransfer.files)
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <Label>Imagens do Imóvel</Label>
        <span className="text-sm text-gray-500">
          {images.length}/{maxImages}
        </span>
      </div>

      {/* Upload Area */}
      <Card 
        className={`border-2 border-dashed transition-colors ${
          dragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <CardContent className="p-6">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              {uploading ? (
                <Loader2 className="h-12 w-12 text-blue-500 animate-spin" />
              ) : (
                <Upload className="h-12 w-12 text-gray-400" />
              )}
            </div>
            
            <p className="text-lg font-medium text-gray-700 mb-2">
              {uploading ? 'Enviando imagens...' : 'Arraste imagens aqui'}
            </p>
            
            <p className="text-sm text-gray-500 mb-4">
              ou clique para selecionar arquivos
            </p>
            
            <Button
              type="button"
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading || images.length >= maxImages}
            >
              <ImageIcon className="mr-2 h-4 w-4" />
              Selecionar Imagens
            </Button>
            
            <Input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleFileSelect(e.target.files)}
            />
            
            <p className="text-xs text-gray-400 mt-2">
              PNG, JPG, WEBP até 5MB cada
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Image Preview Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((image, index) => (
            <div key={index} className="relative group">
              <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-100">
                <Image
                  src={image}
                  alt={`Imagem ${index + 1}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors" />
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => handleRemoveImage(image, index)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-1 text-center">
                Imagem {index + 1}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}