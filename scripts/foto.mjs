/** Foto del escenario, sin los mandos, con la mesa ya cargada. `clip`: qué parte de la ventana se recorta. Devuelve un webp del tamaño pedido. */
export async function photograph(page, clip, { width, height, quality = .8 }) {
  await page.addStyleTag({ content: '.table > *:not(canvas) { visibility: hidden !important; } .table *:not(canvas) { visibility: hidden !important; }' })
  await page.waitForTimeout(800)
  const png = await page.screenshot({ clip })
  const webp = await page.evaluate(async ([b64, w, h, q]) => {
    const img = await createImageBitmap(await (await fetch(`data:image/png;base64,${b64}`)).blob())
    const c = document.createElement('canvas'); c.width = w; c.height = h
    const ctx = c.getContext('2d'); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, 0, 0, w, h)
    return c.toDataURL('image/webp', q).split(',')[1]
  }, [png.toString('base64'), width, height, quality])
  return Buffer.from(webp, 'base64')
}
