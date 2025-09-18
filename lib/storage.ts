import { supabase } from './supabase'

export const uploadImage = async (file: File, propertyCode: string): Promise<string> => {
  try {
    // Gerar nome único para o arquivo
    const fileExt = file.name.split('.').pop()
    const fileName = `${propertyCode}/${Date.now()}.${fileExt}`
    
    // Upload do arquivo
    const { data, error } = await supabase.storage
      .from('imoveis-imagens')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      })

    if (error) throw error

    // Obter URL pública
    const { data: { publicUrl } } = supabase.storage
      .from('imoveis-imagens')
      .getPublicUrl(fileName)

    return publicUrl
  } catch (error) {
    console.error('Erro no upload:', error)
    throw error
  }
}

export const deleteImage = async (imageUrl: string): Promise<void> => {
  try {
    // Extrair o caminho do arquivo da URL
    const urlParts = imageUrl.split('/storage/v1/object/public/imoveis-imagens/')
    if (urlParts.length < 2) return
    
    const filePath = urlParts[1]
    
    const { error } = await supabase.storage
      .from('imoveis-imagens')
      .remove([filePath])

    if (error) throw error
  } catch (error) {
    console.error('Erro ao deletar imagem:', error)
    throw error
  }
}