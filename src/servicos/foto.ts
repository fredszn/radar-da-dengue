const LADO_MAXIMO = 900

/**
 * Redimensiona a foto e a grava de novo como JPEG. Além de economizar espaço, isso descarta
 * os metadados do arquivo original, que podem trazer GPS e modelo do celular.
 */
export async function prepararFoto(arquivo: File): Promise<string> {
  let imagem: ImageBitmap
  try {
    imagem = await createImageBitmap(arquivo)
  } catch {
    throw new Error('Não foi possível ler esta imagem. Tente uma foto JPG ou PNG.')
  }
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagem.width, imagem.height))
  const tela = document.createElement('canvas')
  tela.width = Math.round(imagem.width * escala)
  tela.height = Math.round(imagem.height * escala)
  const ctx = tela.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, tela.width, tela.height)
  ctx.drawImage(imagem, 0, 0, tela.width, tela.height)
  imagem.close()
  return tela.toDataURL('image/jpeg', 0.72)
}
