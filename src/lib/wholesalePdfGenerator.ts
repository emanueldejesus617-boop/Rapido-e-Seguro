import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { WholesaleCustomer, WholesaleSale } from '@/types';
import { formatKz, formatDatePt } from '@/lib/utils';
import {
  getProductConfig,
  groupSalesByMonth,
  formatYearMonthPt,
  MonthSubtotals,
} from '@/components/wholesale/wholesaleConfig';

function getEmissionTimestamp(): string {
  const now = new Date();
  return `${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}/${now.getFullYear()} às ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
}

function sanitizeFilename(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function addPageFooters(doc: jsPDF, title: string) {
  const pageCount = doc.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(148, 163, 184);
    doc.text(title, margin, pageHeight - 7);
    doc.text(`Página ${i} de ${pageCount}`, pageWidth - margin, pageHeight - 7, { align: 'right' });
  }
}

function drawHeader(doc: jsPDF, subtitle: string, periodTitle: string) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 14;

  // Faixa superior azul institucional
  doc.setFillColor(12, 34, 74); // navy / sky-950
  doc.rect(0, 0, pageWidth, 28, 'F');

  // Linha decorativa azul céu
  doc.setFillColor(14, 165, 233); // sky-500
  doc.rect(0, 26, pageWidth, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(255, 255, 255);
  doc.text('CSA — RÁPIDO E SEGURO', margin, 12);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(186, 230, 253);
  doc.text(subtitle, margin, 18.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(255, 255, 255);
  doc.text(periodTitle.toUpperCase(), pageWidth - margin, 12, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(186, 230, 253);
  doc.text(`Emitido em: ${getEmissionTimestamp()}`, pageWidth - margin, 18.5, { align: 'right' });
}

/**
 * Gera e baixa o Relatório Mensal em PDF de um cliente individual
 * (pode ser de um mês específico ou de todos os meses com histórico).
 */
export function downloadCustomerMonthlyPdf({
  customer,
  month,
  userName = 'Utilizador do Sistema',
}: {
  customer: WholesaleCustomer;
  month?: MonthSubtotals | null;
  userName?: string;
}): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;

  const sales = month ? month.sales : customer.sales || [];
  const periodTitle = month ? month.label : 'Histórico Mensal Completo';

  drawHeader(doc, 'Vendas a Grosso — Relatório Individual de Cliente', periodTitle);

  let currentY = 34;

  // Caixa de identificação do cliente
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, currentY, pageWidth - margin * 2, 18, 2, 2, 'FD');

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Cliente:', margin + 4, currentY + 6);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(customer.nome, margin + 20, currentY + 6);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Telefone:', margin + 4, currentY + 11.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(customer.telefone || 'Não informado', margin + 22, currentY + 11.5);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Localização:', margin + 4, currentY + 16);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(customer.localizacao || 'Não informada', margin + 25, currentY + 16);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Emitido por:', pageWidth - margin - 65, currentY + 6);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(userName, pageWidth - margin - 43, currentY + 6);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Registos no Período:', pageWidth - margin - 65, currentY + 11.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(2, 132, 199);
  doc.text(`${sales.length} lançamento(s)`, pageWidth - margin - 31, currentY + 11.5);

  currentY += 23;

  // Totais individuais (sem somar valor + bónus)
  const totalQtd = sales.reduce((acc, s) => acc + (Number(s.quantidade) || 0), 0);
  const totalValor = sales.reduce((acc, s) => acc + (Number(s.valor) || 0), 0);
  const totalBonus = sales.reduce((acc, s) => acc + (Number(s.bonus) || 0), 0);

  // KPIs
  const cardWidth = (pageWidth - margin * 2 - 9) / 4;
  const cardHeight = 18;
  const kpis = [
    { label: 'LANÇAMENTOS', value: `${sales.length}`, color: [15, 23, 42], bg: [241, 245, 249] },
    { label: 'QUANTIDADE TOTAL', value: `${totalQtd} un`, color: [30, 41, 59], bg: [248, 250, 252] },
    { label: 'VALOR DE VENDAS', value: formatKz(totalValor), color: [2, 132, 199], bg: [240, 249, 255] },
    { label: 'TOTAL DE BÓNUS', value: formatKz(totalBonus), color: [180, 83, 9], bg: [254, 252, 232] },
  ];

  kpis.forEach((kpi, idx) => {
    const x = margin + idx * (cardWidth + 3);
    doc.setFillColor(kpi.bg[0], kpi.bg[1], kpi.bg[2]);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, currentY, cardWidth, cardHeight, 2, 2, 'FD');

    doc.setFontSize(6.8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text(kpi.label, x + 3, currentY + 5.5);

    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(kpi.color[0], kpi.color[1], kpi.color[2]);
    doc.text(kpi.value, x + 3, currentY + 13.5);
  });

  currentY += cardHeight + 7;

  // Se for histórico completo (todos os meses), adiciona resumo mês a mês
  const monthsToRender = month ? [month] : groupSalesByMonth(sales);

  if (!month && monthsToRender.length > 1) {
    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('1. RESUMO MENSAL DO CLIENTE', margin, currentY);
    currentY += 2.5;

    autoTable(doc, {
      startY: currentY,
      head: [['Mês / Ano', 'Nº Vendas', 'Quantidade', 'Valor de Vendas (Kz)', 'Bónus (Kz)']],
      body: monthsToRender.map((m) => [
        m.label,
        `${m.salesCount}`,
        `${m.totalQuantidade}`,
        formatKz(m.totalValor),
        formatKz(m.totalBonus),
      ]),
      foot: [[
        'TOTAL GERAL',
        `${sales.length}`,
        `${totalQtd}`,
        formatKz(totalValor),
        formatKz(totalBonus),
      ]],
      theme: 'grid',
      headStyles: {
        fillColor: [12, 34, 74],
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: 'bold',
      },
      footStyles: {
        fillColor: [240, 249, 255],
        textColor: [12, 34, 74],
        fontSize: 7.5,
        fontStyle: 'bold',
      },
      styles: { fontSize: 7.5, cellPadding: 2.2, textColor: [30, 41, 59] },
      columnStyles: {
        1: { halign: 'center' },
        2: { halign: 'right' },
        3: { halign: 'right', fontStyle: 'bold' },
        4: { halign: 'right' },
      },
      margin: { left: margin, right: margin },
    });

    // @ts-expect-error jspdf-autotable injection
    currentY = (doc.lastAutoTable?.finalY || currentY + 30) + 8;
  }

  // Discriminação por produto
  const productMap: Record<string, { label: string; qtd: number; valor: number; bonus: number; count: number }> = {};
  for (const s of sales) {
    const cfg = getProductConfig(s.produto);
    if (!productMap[s.produto]) {
      productMap[s.produto] = { label: cfg.label, qtd: 0, valor: 0, bonus: 0, count: 0 };
    }
    productMap[s.produto].qtd += Number(s.quantidade) || 0;
    productMap[s.produto].valor += Number(s.valor) || 0;
    productMap[s.produto].bonus += Number(s.bonus) || 0;
    productMap[s.produto].count += 1;
  }

  const productRows = Object.values(productMap);
  if (productRows.length > 0) {
    if (currentY + 35 > pageHeight - margin) {
      doc.addPage();
      currentY = margin;
    }

    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    const secTitle = !month && monthsToRender.length > 1 ? '2. DISCRIMINAÇÃO POR PRODUTO' : '1. DISCRIMINAÇÃO POR PRODUTO';
    doc.text(secTitle, margin, currentY);
    currentY += 2.5;

    autoTable(doc, {
      startY: currentY,
      head: [['Produto', 'Lançamentos', 'Quantidade', 'Valor de Vendas (Kz)', 'Bónus (Kz)']],
      body: productRows.map((p) => [
        p.label,
        `${p.count}`,
        `${p.qtd}`,
        formatKz(p.valor),
        formatKz(p.bonus),
      ]),
      foot: [[
        'SUBTOTAL',
        `${sales.length}`,
        `${totalQtd}`,
        formatKz(totalValor),
        formatKz(totalBonus),
      ]],
      theme: 'grid',
      headStyles: {
        fillColor: [15, 23, 42],
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: 'bold',
      },
      footStyles: {
        fillColor: [241, 245, 249],
        textColor: [15, 23, 42],
        fontSize: 7.5,
        fontStyle: 'bold',
      },
      styles: { fontSize: 7.5, cellPadding: 2.2, textColor: [30, 41, 59] },
      columnStyles: {
        1: { halign: 'center' },
        2: { halign: 'right' },
        3: { halign: 'right', fontStyle: 'bold' },
        4: { halign: 'right' },
      },
      margin: { left: margin, right: margin },
    });

    // @ts-expect-error jspdf-autotable injection
    currentY = (doc.lastAutoTable?.finalY || currentY + 30) + 8;
  }

  // Tabela detalhada de vendas
  if (currentY + 35 > pageHeight - margin) {
    doc.addPage();
    currentY = margin;
  }

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  const detTitle = !month && monthsToRender.length > 1 ? '3. EXTRATO DETALHADO DE VENDAS' : '2. EXTRATO DETALHADO DE VENDAS';
  doc.text(detTitle, margin, currentY);
  currentY += 2.5;

  const sortedSales = [...sales].sort((a, b) => (b.data || '').localeCompare(a.data || ''));

  autoTable(doc, {
    startY: currentY,
    head: [['Data', 'Produto', 'Qtd', 'Valor (Kz)', 'Bónus (Kz)', 'Observações']],
    body: sortedSales.map((s) => [
      formatDatePt(s.data),
      getProductConfig(s.produto).label,
      `${s.quantidade}`,
      formatKz(s.valor),
      s.bonus > 0 ? formatKz(s.bonus) : '—',
      s.observacoes || '—',
    ]),
    foot: [[
      'TOTAIS DO PERÍODO',
      `${sales.length} registo(s)`,
      `${totalQtd}`,
      formatKz(totalValor),
      formatKz(totalBonus),
      '',
    ]],
    theme: 'grid',
    headStyles: {
      fillColor: [12, 34, 74],
      textColor: [255, 255, 255],
      fontSize: 7.5,
      fontStyle: 'bold',
    },
    footStyles: {
      fillColor: [240, 249, 255],
      textColor: [12, 34, 74],
      fontSize: 7.5,
      fontStyle: 'bold',
    },
    styles: { fontSize: 7.2, cellPadding: 2, textColor: [30, 41, 59] },
    columnStyles: {
      0: { cellWidth: 22 },
      1: { cellWidth: 28, fontStyle: 'bold' },
      2: { halign: 'right', cellWidth: 16 },
      3: { halign: 'right', cellWidth: 30, fontStyle: 'bold' },
      4: { halign: 'right', cellWidth: 28 },
    },
    margin: { left: margin, right: margin },
  });

  addPageFooters(doc, `CSA Rápido e Seguro — Vendas a Grosso (${customer.nome})`);

  const safeCustomer = sanitizeFilename(customer.nome) || 'Cliente';
  const periodTag = month ? month.yearMonth : 'Todos_Meses';
  doc.save(`Relatorio_Vendas_Grosso_${safeCustomer}_${periodTag}.pdf`);
}

/**
 * Gera e baixa o Relatório Mensal Geral em PDF de TODOS os clientes de Vendas a Grosso
 */
export function downloadAllWholesaleMonthlyPdf({
  sales,
  yearMonth,
  userName = 'Utilizador do Sistema',
}: {
  sales: WholesaleSale[];
  yearMonth: string; // 'YYYY-MM' ou 'all'
  userName?: string;
}): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;

  const filteredSales =
    yearMonth && yearMonth !== 'all'
      ? sales.filter((s) => (s.data || '').startsWith(yearMonth))
      : sales;

  const periodLabel =
    yearMonth && yearMonth !== 'all' ? formatYearMonthPt(yearMonth) : 'Todos os Meses';

  drawHeader(doc, 'Vendas a Grosso — Relatório Mensal Geral (Todos os Clientes)', periodLabel);

  let currentY = 34;

  // Agregação por cliente
  const customerMap: Record<
    string,
    {
      nome: string;
      telefone: string;
      salesCount: number;
      quantidade: number;
      valor: number;
      bonus: number;
    }
  > = {};

  const productMap: Record<
    string,
    {
      label: string;
      salesCount: number;
      quantidade: number;
      valor: number;
      bonus: number;
    }
  > = {};

  let totalQuantidade = 0;
  let totalValor = 0;
  let totalBonus = 0;

  for (const s of filteredSales) {
    const qtd = Number(s.quantidade) || 0;
    const val = Number(s.valor) || 0;
    const bns = Number(s.bonus) || 0;

    totalQuantidade += qtd;
    totalValor += val;
    totalBonus += bns;

    const cId = s.customerId;
    const cName = s.customer?.nome || 'Cliente';
    const cTel = s.customer?.telefone || '—';
    if (!customerMap[cId]) {
      customerMap[cId] = {
        nome: cName,
        telefone: cTel,
        salesCount: 0,
        quantidade: 0,
        valor: 0,
        bonus: 0,
      };
    }
    customerMap[cId].salesCount += 1;
    customerMap[cId].quantidade += qtd;
    customerMap[cId].valor += val;
    customerMap[cId].bonus += bns;

    const cfg = getProductConfig(s.produto);
    if (!productMap[s.produto]) {
      productMap[s.produto] = {
        label: cfg.label,
        salesCount: 0,
        quantidade: 0,
        valor: 0,
        bonus: 0,
      };
    }
    productMap[s.produto].salesCount += 1;
    productMap[s.produto].quantidade += qtd;
    productMap[s.produto].valor += val;
    productMap[s.produto].bonus += bns;
  }

  const customerRows = Object.values(customerMap).sort((a, b) => b.valor - a.valor);
  const productRows = Object.values(productMap).sort((a, b) => b.valor - a.valor);

  // Caixa de metadados
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, currentY, pageWidth - margin * 2, 13, 2, 2, 'FD');

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Período:', margin + 4, currentY + 5.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text(periodLabel, margin + 20, currentY + 5.5);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Emitido por:', margin + 4, currentY + 10.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text(userName, margin + 24, currentY + 10.5);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Âmbito:', pageWidth - margin - 65, currentY + 5.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(15, 23, 42);
  doc.text('Todos os Clientes (Geral)', pageWidth - margin - 49, currentY + 5.5);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('Lançamentos:', pageWidth - margin - 65, currentY + 10.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(2, 132, 199);
  doc.text(`${filteredSales.length} operações`, pageWidth - margin - 41, currentY + 10.5);

  currentY += 18;

  // KPIs
  const cardWidth = (pageWidth - margin * 2 - 9) / 4;
  const cardHeight = 18;
  const kpis = [
    { label: 'CLIENTES ATIVOS', value: `${customerRows.length}`, color: [15, 23, 42], bg: [241, 245, 249] },
    { label: 'QUANTIDADE TOTAL', value: `${totalQuantidade} un`, color: [30, 41, 59], bg: [248, 250, 252] },
    { label: 'VALOR DE VENDAS', value: formatKz(totalValor), color: [2, 132, 199], bg: [240, 249, 255] },
    { label: 'TOTAL DE BÓNUS', value: formatKz(totalBonus), color: [180, 83, 9], bg: [254, 252, 232] },
  ];

  kpis.forEach((kpi, idx) => {
    const x = margin + idx * (cardWidth + 3);
    doc.setFillColor(kpi.bg[0], kpi.bg[1], kpi.bg[2]);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, currentY, cardWidth, cardHeight, 2, 2, 'FD');

    doc.setFontSize(6.8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text(kpi.label, x + 3, currentY + 5.5);

    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(kpi.color[0], kpi.color[1], kpi.color[2]);
    doc.text(kpi.value, x + 3, currentY + 13.5);
  });

  currentY += cardHeight + 7;

  // 1. Resumo por Cliente
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(15, 23, 42);
  doc.text('1. RESUMO CONSOLIDADO POR CLIENTE', margin, currentY);
  currentY += 2.5;

  if (customerRows.length === 0) {
    doc.setFontSize(8.5);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text('Nenhuma venda a grosso registada para o período selecionado.', margin, currentY + 6);
    currentY += 14;
  } else {
    autoTable(doc, {
      startY: currentY,
      head: [['Cliente', 'Telefone', 'Nº Vendas', 'Qtd', 'Valor de Vendas (Kz)', 'Bónus (Kz)']],
      body: customerRows.map((c) => [
        c.nome,
        c.telefone,
        `${c.salesCount}`,
        `${c.quantidade}`,
        formatKz(c.valor),
        formatKz(c.bonus),
      ]),
      foot: [[
        'TOTAL GERAL',
        `${customerRows.length} cliente(s)`,
        `${filteredSales.length}`,
        `${totalQuantidade}`,
        formatKz(totalValor),
        formatKz(totalBonus),
      ]],
      theme: 'grid',
      headStyles: {
        fillColor: [12, 34, 74],
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: 'bold',
      },
      footStyles: {
        fillColor: [240, 249, 255],
        textColor: [12, 34, 74],
        fontSize: 7.5,
        fontStyle: 'bold',
      },
      styles: { fontSize: 7.3, cellPadding: 2.2, textColor: [30, 41, 59] },
      columnStyles: {
        0: { fontStyle: 'bold' },
        2: { halign: 'center', cellWidth: 18 },
        3: { halign: 'right', cellWidth: 18 },
        4: { halign: 'right', cellWidth: 34, fontStyle: 'bold' },
        5: { halign: 'right', cellWidth: 30 },
      },
      margin: { left: margin, right: margin },
    });

    // @ts-expect-error jspdf-autotable injection
    currentY = (doc.lastAutoTable?.finalY || currentY + 30) + 8;
  }

  // 2. Resumo por Produto
  if (productRows.length > 0) {
    if (currentY + 35 > pageHeight - margin) {
      doc.addPage();
      currentY = margin;
    }

    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('2. RESUMO POR PRODUTO', margin, currentY);
    currentY += 2.5;

    autoTable(doc, {
      startY: currentY,
      head: [['Produto', 'Lançamentos', 'Quantidade', 'Valor de Vendas (Kz)', 'Bónus (Kz)']],
      body: productRows.map((p) => [
        p.label,
        `${p.salesCount}`,
        `${p.quantidade}`,
        formatKz(p.valor),
        formatKz(p.bonus),
      ]),
      foot: [[
        'SUBTOTAL PRODUTOS',
        `${filteredSales.length}`,
        `${totalQuantidade}`,
        formatKz(totalValor),
        formatKz(totalBonus),
      ]],
      theme: 'grid',
      headStyles: {
        fillColor: [15, 23, 42],
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: 'bold',
      },
      footStyles: {
        fillColor: [241, 245, 249],
        textColor: [15, 23, 42],
        fontSize: 7.5,
        fontStyle: 'bold',
      },
      styles: { fontSize: 7.3, cellPadding: 2.2, textColor: [30, 41, 59] },
      columnStyles: {
        0: { fontStyle: 'bold' },
        1: { halign: 'center' },
        2: { halign: 'right' },
        3: { halign: 'right', fontStyle: 'bold' },
        4: { halign: 'right' },
      },
      margin: { left: margin, right: margin },
    });

    // @ts-expect-error jspdf-autotable injection
    currentY = (doc.lastAutoTable?.finalY || currentY + 30) + 8;
  }

  // 3. Registo Detalhado de Todas as Vendas no Período
  if (filteredSales.length > 0) {
    if (currentY + 35 > pageHeight - margin) {
      doc.addPage();
      currentY = margin;
    }

    doc.setFontSize(9.5);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('3. REGISTO DETALHADO DE LANÇAMENTOS', margin, currentY);
    currentY += 2.5;

    const sortedSales = [...filteredSales].sort((a, b) => (b.data || '').localeCompare(a.data || ''));

    autoTable(doc, {
      startY: currentY,
      head: [['Data', 'Cliente', 'Produto', 'Qtd', 'Valor (Kz)', 'Bónus (Kz)']],
      body: sortedSales.map((s) => [
        formatDatePt(s.data),
        s.customer?.nome || 'Cliente',
        getProductConfig(s.produto).label,
        `${s.quantidade}`,
        formatKz(s.valor),
        s.bonus > 0 ? formatKz(s.bonus) : '—',
      ]),
      foot: [[
        'TOTAIS',
        `${filteredSales.length} lançamento(s)`,
        '',
        `${totalQuantidade}`,
        formatKz(totalValor),
        formatKz(totalBonus),
      ]],
      theme: 'grid',
      headStyles: {
        fillColor: [12, 34, 74],
        textColor: [255, 255, 255],
        fontSize: 7.5,
        fontStyle: 'bold',
      },
      footStyles: {
        fillColor: [240, 249, 255],
        textColor: [12, 34, 74],
        fontSize: 7.5,
        fontStyle: 'bold',
      },
      styles: { fontSize: 7.1, cellPadding: 2, textColor: [30, 41, 59] },
      columnStyles: {
        0: { cellWidth: 21 },
        1: { fontStyle: 'bold' },
        2: { cellWidth: 26 },
        3: { halign: 'right', cellWidth: 16 },
        4: { halign: 'right', cellWidth: 30, fontStyle: 'bold' },
        5: { halign: 'right', cellWidth: 26 },
      },
      margin: { left: margin, right: margin },
    });
  }

  addPageFooters(doc, `CSA Rápido e Seguro — Relatório Geral de Vendas a Grosso (${periodLabel})`);

  const periodTag = yearMonth && yearMonth !== 'all' ? yearMonth : 'Todos_Meses';
  doc.save(`Relatorio_Geral_Vendas_Grosso_${periodTag}.pdf`);
}
