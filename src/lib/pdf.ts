import jsPDF from 'jspdf'

const brl = (v: any) => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const cut = (s: string, n: number) => (s && s.length > n ? s.slice(0, n - 1) + '…' : s || '')

export type GradeRow = { largura?: any; altura?: any; qtd?: any; tamanho?: any }
export type PdfItem = {
  produto?: string; medidas?: string; qtd?: any; valorUnit?: any; subtotal?: any
  imagem?: string | null      // data URL (mockup)
  grade?: GradeRow[]          // grade de tamanhos
}
type Empresa = { razaoSocial?: string; cnpj?: string; whatsapp?: string; email?: string; endereco?: string }

function fmtFromDataUrl(d: string) {
  const m = d.match(/^data:image\/(png|jpe?g|webp)/i)
  const t = (m?.[1] || 'png').toUpperCase()
  return t === 'JPG' ? 'JPEG' : t
}

// Gera e baixa um PDF profissional do orçamento com a marca DelePrint.
export function gerarOrcamentoPDF(orc: any, itens: PdfItem[], empresa?: Empresa) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const W = 595, H = 842, M = 40
  const B900: [number, number, number] = [15, 42, 107]
  const B600: [number, number, number] = [26, 78, 224]
  const INK: [number, number, number] = [17, 24, 39]
  const SLATE: [number, number, number] = [100, 116, 139]
  const LIGHT: [number, number, number] = [244, 247, 252]

  // ---- Cabeçalho ----
  doc.setFillColor(...B900); doc.rect(0, 0, W, 92, 'F')
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(26)
  doc.text('DelePrint', M, 48)
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(190, 211, 255)
  doc.text('Comunicação Visual & Gráfica', M, 66)
  const razao = empresa?.razaoSocial || 'DelePrint Comunicação Visual'
  const wpp = empresa?.whatsapp || '(11) 94744-0826'
  const email = empresa?.email || 'contato@deleprint.com.br'
  doc.setFontSize(8.5); doc.setTextColor(220, 230, 255)
  doc.text([razao, wpp, email].join('   ·   '), W - M, 40, { align: 'right' })
  if (empresa?.cnpj) doc.text('CNPJ ' + empresa.cnpj, W - M, 54, { align: 'right' })
  if (empresa?.endereco) doc.text(cut(empresa.endereco, 60), W - M, 68, { align: 'right' })

  // ---- Título / número ----
  let y = 128
  doc.setTextColor(...INK); doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.text('ORÇAMENTO', M, y)
  doc.setTextColor(...B600); doc.setFontSize(14); doc.text('Nº ' + (orc.codigo || '—'), W - M, y, { align: 'right' })

  // ---- Cliente ----
  y += 22
  doc.setDrawColor(226, 232, 240); doc.setFillColor(...LIGHT); doc.roundedRect(M, y, W - M * 2, 58, 8, 8, 'F')
  doc.setFontSize(8.5); doc.setTextColor(...SLATE); doc.setFont('helvetica', 'normal')
  doc.text('CLIENTE', M + 14, y + 18); doc.text('DATA', W - M - 150, y + 18); doc.text('VALIDADE', W - M - 70, y + 18)
  doc.setTextColor(...INK); doc.setFont('helvetica', 'bold'); doc.setFontSize(11)
  doc.text(cut(orc.empresa || orc.cliente || '—', 42), M + 14, y + 36)
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...SLATE)
  if (orc.cliente && orc.empresa) doc.text(cut(orc.cliente, 42), M + 14, y + 50)
  doc.setTextColor(...INK); doc.setFontSize(10)
  doc.text(String(orc.criado || '—'), W - M - 150, y + 36); doc.text(String(orc.validade || '—'), W - M - 70, y + 36)

  // ---- Itens (blocos: imagem + grade) ----
  y += 82
  doc.setFillColor(...B900); doc.rect(M, y - 16, W - M * 2, 24, 'F')
  doc.setTextColor(255, 255, 255); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5)
  doc.text('ITENS DO ORÇAMENTO', M + 12, y); doc.text('SUBTOTAL', W - M - 12, y, { align: 'right' })
  y += 16

  let subtotal = 0
  const IMG = 58
  itens.forEach((it, i) => {
    const grade = (it.grade || []).filter((g) => Number(g.qtd) > 0)
    const linhasGrade = grade.length || 1
    const blockH = Math.max(it.imagem ? IMG + 12 : 0, 30 + linhasGrade * 12)
    if (y + blockH > H - 90) { doc.addPage(); y = 60 }
    if (i % 2 === 1) { doc.setFillColor(248, 250, 252); doc.rect(M, y - 4, W - M * 2, blockH, 'F') }

    let tx = M + 12
    if (it.imagem) {
      try { doc.addImage(it.imagem, fmtFromDataUrl(it.imagem), M + 6, y, IMG, IMG); } catch {}
      doc.setDrawColor(226, 232, 240); doc.roundedRect(M + 6, y, IMG, IMG, 4, 4, 'S')
      tx = M + IMG + 16
    }
    doc.setTextColor(...INK); doc.setFont('helvetica', 'bold'); doc.setFontSize(10)
    doc.text(cut(it.produto || '—', 52), tx, y + 12)
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...SLATE)
    let gy = y + 26
    if (grade.length) {
      grade.forEach((g) => {
        const linha = g.tamanho != null && g.tamanho !== ''
          ? `• Tam. ${g.tamanho}  —  ${g.qtd} un  ·  ${brl(it.valorUnit)}/un`
          : `• ${g.largura} x ${g.altura} m  —  ${g.qtd} un  ·  ${brl(it.valorUnit)}/m²`
        doc.text(linha, tx, gy); gy += 12
      })
    } else {
      doc.text(`${it.medidas || ''}  ·  ${it.qtd || 1} un  ·  ${brl(it.valorUnit)}`, tx, gy); gy += 12
    }
    const sub = Number(it.subtotal) || 0; subtotal += sub
    doc.setTextColor(...INK); doc.setFont('helvetica', 'bold'); doc.setFontSize(11)
    doc.text(brl(sub), W - M - 12, y + 12, { align: 'right' })
    doc.setFont('helvetica', 'normal')
    y += blockH + 4
    doc.setDrawColor(238, 241, 247); doc.line(M, y - 2, W - M, y - 2)
  })

  // ---- Totais ----
  const desconto = Number(orc.desconto) || 0, entrega = Number(orc.entrega) || 0
  const total = subtotal - desconto + entrega
  y += 8
  const linha = (label: string, val: string, bold = false, color: [number, number, number] = INK) => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal'); doc.setFontSize(bold ? 12 : 9.5)
    doc.setTextColor(...SLATE); doc.text(label, W - M - 150, y)
    doc.setTextColor(...color); doc.text(val, W - M, y, { align: 'right' }); y += bold ? 22 : 16
  }
  linha('Subtotal', brl(subtotal))
  if (desconto > 0) linha('Desconto', '- ' + brl(desconto))
  if (entrega > 0) linha('Entrega / instalação', '+ ' + brl(entrega))
  doc.setFillColor(...LIGHT); doc.roundedRect(W - M - 220, y - 14, 220, 30, 6, 6, 'F')
  linha('TOTAL', brl(total), true, B600)

  // ---- Condições ----
  y += 10; doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...INK)
  doc.text('Condições', M, y); y += 15
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...SLATE)
  doc.text('Prazo de produção: ' + (orc.prazo || 'a combinar'), M, y); y += 14
  doc.text('Pagamento: ' + (orc.condPagamento || '50% entrada + 50% na entrega'), M, y); y += 14
  if (orc.observacoes) { doc.text('Obs.: ' + cut(orc.observacoes, 90), M, y); y += 14 }

  // ---- Rodapé ----
  doc.setDrawColor(226, 232, 240); doc.line(M, 800, W - M, 800)
  doc.setFontSize(8); doc.setTextColor(...SLATE)
  doc.text('Obrigado pela preferência! · DelePrint — Gestão inteligente para gráficas modernas.', M, 816)
  doc.text(razao, W - M, 816, { align: 'right' })

  doc.save(`Orcamento-${orc.codigo || 'DelePrint'}.pdf`)
}
