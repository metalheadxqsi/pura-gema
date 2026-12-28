#!/usr/bin/env python3
"""
Genera la plantilla financiera en Microsoft Excel (.xlsx) de Pura Gema
sincronizada con src/data/catalogo.json.

Uso:
  python3 scripts/generar-excel-financiero.py

Salida:
  finanzas/Pura-Gema-Control-Financiero.xlsx
"""
import json
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = Path(__file__).resolve().parent.parent
CATALOGO_PATH = ROOT / "src" / "data" / "catalogo.json"
OUT_DIR = ROOT / "finanzas"
OUT_PATH = OUT_DIR / "Pura-Gema-Control-Financiero.xlsx"

# Pura Gema palette
EMERALD = "0B261C"
EMERALD_MID = "143D2D"
SAGE_SOFT = "E7EFE9"
IVORY = "FBF9F4"
SAND = "F2EDE3"
GOLD = "9B7A38"
GOLD_SOFT = "F4EBD8"
INPUT_BG = "FFFDF5"
INK = "171917"
MUTED = "6B7069"
BORDER_COLOR = "D5CEBF"

thin = Side(border_style="thin", color=BORDER_COLOR)
med_emerald = Side(border_style="medium", color=EMERALD)
cell_border = Border(left=thin, right=thin, top=thin, bottom=thin)
header_border = Border(left=thin, right=thin, top=med_emerald, bottom=med_emerald)

font_title = Font(name="Calibri", size=18, bold=True, color="FFFFFF")
font_subtitle = Font(name="Calibri", size=10, italic=True, color="D7BE83")
font_section = Font(name="Calibri", size=11, bold=True, color=EMERALD)
font_header = Font(name="Calibri", size=10, bold=True, color="FFFFFF")
font_body = Font(name="Calibri", size=10, color=INK)
font_bold = Font(name="Calibri", size=10, bold=True, color=INK)
font_kpi_val = Font(name="Calibri", size=14, bold=True, color=EMERALD)
font_kpi_lbl = Font(name="Calibri", size=9, bold=True, color=MUTED)
font_input = Font(name="Calibri", size=10, color="1D4ED8")

fill_emerald = PatternFill("solid", fgColor=EMERALD)
fill_header = PatternFill("solid", fgColor=EMERALD_MID)
fill_sage = PatternFill("solid", fgColor=SAGE_SOFT)
fill_ivory = PatternFill("solid", fgColor=IVORY)
fill_sand = PatternFill("solid", fgColor=SAND)
fill_gold_soft = PatternFill("solid", fgColor=GOLD_SOFT)
fill_input = PatternFill("solid", fgColor=INPUT_BG)
fill_white = PatternFill("solid", fgColor="FFFFFF")

COP_FMT = '"$"#,##0'
PCT_FMT = "0.0%"
DATE_FMT = "yyyy-mm-dd"
DEC_FMT = "#,##0.00"


def apply_banner(ws, max_col: int, title: str, subtitle: str) -> None:
    ws.merge_cells(start_row=1, start_column=1, end_row=1, end_column=max_col)
    ws.merge_cells(start_row=2, start_column=1, end_row=2, end_column=max_col)
    t = ws.cell(row=1, column=1, value=title)
    t.font = font_title
    t.fill = fill_emerald
    t.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws.row_dimensions[1].height = 34

    s = ws.cell(row=2, column=1, value=subtitle)
    s.font = font_subtitle
    s.fill = fill_emerald
    s.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws.row_dimensions[2].height = 20

    for c in range(1, max_col + 1):
        ws.cell(row=1, column=c).fill = fill_emerald
        ws.cell(row=2, column=c).fill = fill_emerald


def style_header_row(ws, row: int, headers: list[str], col_widths: list[float]) -> None:
    ws.row_dimensions[row].height = 26
    for idx, (label, width) in enumerate(zip(headers, col_widths), start=1):
        cell = ws.cell(row=row, column=idx, value=label)
        cell.font = font_header
        cell.fill = fill_header
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = header_border
        ws.column_dimensions[get_column_letter(idx)].width = width


def build_workbook() -> Path:
    with CATALOGO_PATH.open("r", encoding="utf-8") as f:
        catalogo = json.load(f)

    piezas = catalogo.get("piezas", [])
    marca = catalogo.get("marca", {})
    wa_num = marca.get("whatsappNumero", "573208417781")

    wb = Workbook()

    # ---------------------------------------------------------
    # HOJA 1: Resumen
    # ---------------------------------------------------------
    ws_res = wb.active
    ws_res.title = "Resumen"
    ws_res.views.sheetView[0].showGridLines = False
    apply_banner(
        ws_res,
        6,
        "Pura Gema · Control Financiero (COP)",
        f"Resumen ejecutivo conectado automáticamente a Inventario, Ventas, Gastos y Rifas · WhatsApp +{wa_num}",
    )

    ws_res.column_dimensions["A"].width = 4
    ws_res.column_dimensions["B"].width = 28
    ws_res.column_dimensions["C"].width = 22
    ws_res.column_dimensions["D"].width = 4
    ws_res.column_dimensions["E"].width = 28
    ws_res.column_dimensions["F"].width = 22

    # Section title row 4
    ws_res.row_dimensions[3].height = 14
    ws_res.merge_cells("B4:C4")
    c_l = ws_res.cell(row=4, column=2, value="INDICADORES DE VENTAS Y UTILIDAD")
    c_l.font = font_section
    c_l.fill = fill_sand
    c_l.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    c_l.border = header_border
    ws_res.cell(row=4, column=3).border = header_border

    ws_res.merge_cells("E4:F4")
    c_r = ws_res.cell(row=4, column=5, value="INVENTARIO Y RIFAS (LOTERÍA DE BOYACÁ)")
    c_r.font = font_section
    c_r.fill = fill_sand
    c_r.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    c_r.border = header_border
    ws_res.cell(row=4, column=6).border = header_border
    ws_res.row_dimensions[4].height = 24

    left_kpis = [
        ("Ventas pagadas totales (COP)", '=SUMIF(Ventas!L4:L103,"Pagado",Ventas!G4:G103)', COP_FMT),
        ("Ventas pendientes / abonos (COP)", '=SUMIF(Ventas!L4:L103,"Abono",Ventas!G4:G103)+SUMIF(Ventas!L4:L103,"Pendiente",Ventas!G4:G103)', COP_FMT),
        ("Costo de piezas vendidas (COP)", '=SUMIF(Ventas!L4:L103,"Pagado",Ventas!H4:H103)', COP_FMT),
        ("Envíos + comisiones ventas (COP)", '=SUMIF(Ventas!L4:L103,"Pagado",Ventas!I4:I103)+SUMIF(Ventas!L4:L103,"Pagado",Ventas!J4:J103)', COP_FMT),
        ("Utilidad bruta en ventas (COP)", '=SUMIF(Ventas!L4:L103,"Pagado",Ventas!K4:K103)', COP_FMT),
        ("Gastos operativos totales (COP)", "=SUM(Gastos!E4:E103)", COP_FMT),
        ("Recaudo actual en rifas (COP)", "=SUM(Rifas!H4:H23)", COP_FMT),
        ("UTILIDAD NETA TOTAL (COP)", "=C9-C10+C11", COP_FMT),
        ("Margen bruto sobre ventas (%)", "=IF(C5=0,0,C9/C5)", PCT_FMT),
    ]

    right_kpis = [
        ("Total piezas registradas", "=COUNTA(Inventario!A4:A100)", "0"),
        ("Piezas disponibles", '=COUNTIF(Inventario!I4:I100,"Disponible")', "0"),
        ("Piezas en rifa", '=COUNTIF(Inventario!I4:I100,"En rifa")', "0"),
        ("Piezas vendidas", '=COUNTIF(Inventario!I4:I100,"Vendida")', "0"),
        ("Capital invertido en stock (COP)", '=SUMIF(Inventario!I4:I100,"Disponible",Inventario!J4:J100)+SUMIF(Inventario!I4:I100,"En rifa",Inventario!J4:J100)', COP_FMT),
        ("Valor venta stock disponible (COP)", '=SUMIF(Inventario!I4:I100,"Disponible",Inventario!K4:K100)+SUMIF(Inventario!I4:I100,"En rifa",Inventario!K4:K100)', COP_FMT),
        ("Utilidad potencial stock (COP)", '=SUMIF(Inventario!I4:I100,"Disponible",Inventario!L4:L100)+SUMIF(Inventario!I4:I100,"En rifa",Inventario!L4:L100)', COP_FMT),
        ("Boletas vendidas (rifas activas)", "=SUM(Rifas!G4:G23)", "0"),
        ("Ganancia proyectada rifas (COP)", "=SUM(Rifas!J4:J23)", COP_FMT),
    ]

    for i, ((lbl, formula, fmt), (rlbl, rformula, rfmt)) in enumerate(zip(left_kpis, right_kpis), start=5):
        ws_res.row_dimensions[i].height = 25
        is_highlight = "UTILIDAD NETA" in lbl

        cl = ws_res.cell(row=i, column=2, value=lbl)
        cl.font = font_bold if is_highlight else font_body
        cl.fill = fill_sage if is_highlight else fill_white
        cl.border = cell_border
        cl.alignment = Alignment(vertical="center", indent=1)

        cv = ws_res.cell(row=i, column=3, value=formula)
        cv.font = font_kpi_val if is_highlight else font_bold
        cv.fill = fill_sage if is_highlight else fill_ivory
        cv.border = cell_border
        cv.number_format = fmt
        cv.alignment = Alignment(horizontal="right", vertical="center")

        rl = ws_res.cell(row=i, column=5, value=rlbl)
        rl.font = font_body
        rl.fill = fill_white
        rl.border = cell_border
        rl.alignment = Alignment(vertical="center", indent=1)

        rv = ws_res.cell(row=i, column=6, value=rformula)
        rv.font = font_bold
        rv.fill = fill_ivory
        rv.border = cell_border
        rv.number_format = rfmt
        rv.alignment = Alignment(horizontal="right", vertical="center")

    # Expenses by category mini-table
    ws_res.row_dimensions[15].height = 14
    ws_res.merge_cells("B16:C16")
    h_g = ws_res.cell(row=16, column=2, value="GASTOS POR CATEGORÍA (COP)")
    h_g.font = font_section
    h_g.fill = fill_sand
    h_g.border = header_border
    ws_res.cell(row=16, column=3).border = header_border
    h_g.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws_res.row_dimensions[16].height = 24

    gasto_cats = [
        "Compra gemas",
        "Oro y taller",
        "Certificación geológica",
        "Empaque y papelería",
        "Envíos asegurados",
        "Publicidad",
        "Herramientas",
        "Otros",
    ]
    for offset, cat in enumerate(gasto_cats, start=17):
        ws_res.row_dimensions[offset].height = 22
        cc = ws_res.cell(row=offset, column=2, value=cat)
        cc.font = font_body
        cc.fill = fill_white
        cc.border = cell_border
        cc.alignment = Alignment(vertical="center", indent=1)

        cv = ws_res.cell(row=offset, column=3, value=f'=SUMIF(Gastos!B4:B103,"{cat}",Gastos!E4:E103)')
        cv.font = font_body
        cv.fill = fill_ivory
        cv.border = cell_border
        cv.number_format = COP_FMT
        cv.alignment = Alignment(horizontal="right", vertical="center")

    # Quick sales by channel mini-table
    ws_res.merge_cells("E16:F16")
    h_c = ws_res.cell(row=16, column=5, value="VENTAS PAGADAS POR CANAL (COP)")
    h_c.font = font_section
    h_c.fill = fill_sand
    h_c.border = header_border
    ws_res.cell(row=16, column=6).border = header_border
    h_c.alignment = Alignment(horizontal="left", vertical="center", indent=1)

    canales = ["WhatsApp", "Instagram", "Referido", "Feria", "Rifa"]
    for offset, canal in enumerate(canales, start=17):
        cc = ws_res.cell(row=offset, column=5, value=canal)
        cc.font = font_body
        cc.fill = fill_white
        cc.border = cell_border
        cc.alignment = Alignment(vertical="center", indent=1)

        cv = ws_res.cell(
            row=offset,
            column=6,
            value=f'=SUMIFS(Ventas!G4:G103,Ventas!F4:F103,"{canal}",Ventas!L4:L103,"Pagado")',
        )
        cv.font = font_body
        cv.fill = fill_ivory
        cv.border = cell_border
        cv.number_format = COP_FMT
        cv.alignment = Alignment(horizontal="right", vertical="center")

    ws_res.merge_cells("B26:F26")
    note = ws_res.cell(
        row=26,
        column=2,
        value="Tip: las celdas con fondo crema claro (texto azul) son editables manualmente. Las demás contienen fórmulas automáticas.",
    )
    note.font = Font(name="Calibri", size=9, italic=True, color=MUTED)
    note.fill = fill_gold_soft
    note.alignment = Alignment(horizontal="left", vertical="center", indent=1)
    ws_res.row_dimensions[26].height = 22

    # ---------------------------------------------------------
    # HOJA 2: Inventario
    # ---------------------------------------------------------
    ws_inv = wb.create_sheet("Inventario")
    apply_banner(
        ws_inv,
        14,
        "Inventario Pura Gema (Sincronizado con catalogo.json)",
        "Ingresa el Costo Total COP (gema + oro/taller + certificado geológico) en la columna J para calcular márgenes automáticamente.",
    )
    inv_headers = [
        "ID",
        "Nombre de la pieza",
        "Categoría",
        "Origen",
        "Quilates",
        "Tratamiento",
        "Material",
        "Peso (g)",
        "Estado",
        "Costo Total COP\n(Editable)",
        "Precio Venta COP",
        "Margen COP",
        "Margen %",
        "Certificado\nGeológico",
    ]
    inv_widths = [13, 30, 17, 16, 12, 22, 24, 10, 13, 18, 18, 16, 11, 13]
    style_header_row(ws_inv, 3, inv_headers, inv_widths)

    dv_estado = DataValidation(type="list", formula1='"Disponible,En rifa,Vendida"', allow_blank=True)
    dv_cat = DataValidation(
        type="list",
        formula1='"esmeraldas,oro-macizo-18k,oro-laminado-18k,rifas"',
        allow_blank=True,
    )
    ws_inv.add_data_validation(dv_estado)
    ws_inv.add_data_validation(dv_cat)

    for idx, p in enumerate(piezas, start=4):
        ws_inv.row_dimensions[idx].height = 22
        estado = "Vendida" if not p.get("disponible", True) else ("En rifa" if p.get("enRifa") else "Disponible")
        vals = [
            p.get("id", ""),
            p.get("nombre", ""),
            p.get("categoria", ""),
            p.get("origen", ""),
            p.get("quilates", ""),
            p.get("tratamiento", ""),
            p.get("material", ""),
            float(p.get("pesoGramos", 0) or 0),
            estado,
            0,  # Editable cost placeholder so user inputs real private costs locally
            int(p.get("precioCop", 0) or 0),
            f'=IF(OR(K{idx}="",J{idx}=""),"",K{idx}-J{idx})',
            f'=IF(OR(K{idx}="",K{idx}=0,J{idx}=""),"",(K{idx}-J{idx})/K{idx})',
            "Sí",
        ]
        for col, val in enumerate(vals, start=1):
            c = ws_inv.cell(row=idx, column=col, value=val)
            c.border = cell_border
            c.font = font_input if col in (10, 11) else font_body
            c.fill = fill_input if col in (10, 11) else fill_white
            c.alignment = Alignment(vertical="center", horizontal="right" if col in (8, 10, 11, 12, 13) else "left")
            if col == 8:
                c.number_format = DEC_FMT
            elif col in (10, 11, 12):
                c.number_format = COP_FMT
            elif col == 13:
                c.number_format = PCT_FMT
            elif col in (9, 14):
                c.alignment = Alignment(horizontal="center", vertical="center")

    # Empty formula-ready rows up to 100
    for r in range(4 + len(piezas), 101):
        ws_inv.cell(row=r, column=12, value=f'=IF(OR(K{r}="",J{r}=""),"",K{r}-J{r})').number_format = COP_FMT
        ws_inv.cell(row=r, column=13, value=f'=IF(OR(K{r}="",K{r}=0,J{r}=""),"",(K{r}-J{r})/K{r})').number_format = PCT_FMT
        ws_inv.cell(row=r, column=10).fill = fill_input
        ws_inv.cell(row=r, column=10).number_format = COP_FMT
        ws_inv.cell(row=r, column=11).fill = fill_input
        ws_inv.cell(row=r, column=11).number_format = COP_FMT
        ws_inv.cell(row=r, column=8).number_format = DEC_FMT
        for col in range(1, 15):
            ws_inv.cell(row=r, column=col).border = cell_border

    dv_cat.add("C4:C100")
    dv_estado.add("I4:I100")
    ws_inv.freeze_panes = "A4"

    # ---------------------------------------------------------
    # HOJA 3: Ventas
    # ---------------------------------------------------------
    ws_ven = wb.create_sheet("Ventas")
    apply_banner(
        ws_ven,
        13,
        "Registro de Ventas (COP)",
        "Anota cada venta confirmada. El resumen ejecutivo solo suma en utilidad los registros marcados como 'Pagado'.",
    )
    ven_headers = [
        "Fecha",
        "Ref. Pieza",
        "Nombre de la pieza",
        "Cliente",
        "Ciudad",
        "Canal",
        "Precio Venta COP",
        "Costo Pieza COP",
        "Envío Asegurado COP",
        "Comisiones / Otros COP",
        "Utilidad Bruta COP",
        "Estado Pago",
        "Notas / # Certificado",
    ]
    ven_widths = [13, 13, 28, 22, 16, 14, 17, 17, 17, 17, 17, 14, 24]
    style_header_row(ws_ven, 3, ven_headers, ven_widths)

    dv_canal = DataValidation(type="list", formula1='"WhatsApp,Instagram,Referido,Feria,Rifa"', allow_blank=True)
    dv_pago = DataValidation(type="list", formula1='"Pagado,Abono,Pendiente"', allow_blank=True)
    ws_ven.add_data_validation(dv_canal)
    ws_ven.add_data_validation(dv_pago)

    for r in range(4, 104):
        ws_ven.row_dimensions[r].height = 20
        ws_ven.cell(row=r, column=1).number_format = DATE_FMT
        for col in (7, 8, 9, 10):
            cell = ws_ven.cell(row=r, column=col)
            cell.number_format = COP_FMT
            cell.fill = fill_input
            cell.font = font_input
        u = ws_ven.cell(row=r, column=11, value=f'=IF(G{r}="","",G{r}-H{r}-I{r}-J{r})')
        u.number_format = COP_FMT
        u.font = font_bold
        u.fill = fill_ivory
        for col in range(1, 14):
            ws_ven.cell(row=r, column=col).border = cell_border

    dv_canal.add("F4:F103")
    dv_pago.add("L4:L103")
    ws_ven.freeze_panes = "A4"

    # ---------------------------------------------------------
    # HOJA 4: Gastos
    # ---------------------------------------------------------
    ws_gas = wb.create_sheet("Gastos")
    apply_banner(
        ws_gas,
        7,
        "Registro de Gastos Operativos (COP)",
        "Controla compras de lotes, hechura de taller, certificados geológicos, empaques, publicidad y envíos.",
    )
    gas_headers = [
        "Fecha",
        "Categoría",
        "Descripción",
        "Proveedor / Taller",
        "Valor COP",
        "Método de pago",
        "Soporte / Factura",
    ]
    gas_widths = [13, 24, 34, 24, 18, 18, 22]
    style_header_row(ws_gas, 3, gas_headers, gas_widths)

    dv_gcat = DataValidation(
        type="list",
        formula1='"Compra gemas,Oro y taller,Certificación geológica,Empaque y papelería,Envíos asegurados,Publicidad,Herramientas,Otros"',
        allow_blank=True,
    )
    ws_gas.add_data_validation(dv_gcat)

    for r in range(4, 104):
        ws_gas.row_dimensions[r].height = 20
        ws_gas.cell(row=r, column=1).number_format = DATE_FMT
        val_cell = ws_gas.cell(row=r, column=5)
        val_cell.number_format = COP_FMT
        val_cell.fill = fill_input
        val_cell.font = font_input
        for col in range(1, 8):
            ws_gas.cell(row=r, column=col).border = cell_border

    dv_gcat.add("B4:B103")
    ws_gas.freeze_panes = "A4"

    # ---------------------------------------------------------
    # HOJA 5: Rifas
    # ---------------------------------------------------------
    ws_rif = wb.create_sheet("Rifas")
    apply_banner(
        ws_rif,
        11,
        "Control de Rifas · Dinámica Lotería de Boyacá",
        "Lleva el punto de equilibrio, boletas vendidas y ganancia proyectada por cada sorteo oficial.",
    )
    rif_headers = [
        "Ref. Pieza",
        "Premio",
        "Fecha Sorteo\n(Lotería Boyacá)",
        "Total\nBoletas",
        "Valor Boleta\nCOP",
        "Costo Premio\n+ Certificado COP",
        "Boletas\nVendidas",
        "Recaudo Actual\nCOP",
        "Punto Equilibrio\n(Boletas)",
        "Ganancia Proyectada\n(100% vendidas)",
        "Estado",
    ]
    rif_widths = [13, 30, 16, 12, 15, 18, 12, 17, 16, 20, 14]
    style_header_row(ws_rif, 3, rif_headers, rif_widths)

    dv_restado = DataValidation(type="list", formula1='"Activa,Finalizada,Cancelada"', allow_blank=True)
    ws_rif.add_data_validation(dv_restado)

    raffle_items = [p for p in piezas if p.get("enRifa") or p.get("categoria") == "rifas"]
    for idx, p in enumerate(raffle_items, start=4):
        ws_rif.row_dimensions[idx].height = 24
        ticket_val = int(p.get("precioCop", 0)) if p.get("categoria") == "rifas" else 50000
        vals = [
            p.get("id", ""),
            p.get("nombre", ""),
            "",
            100,
            ticket_val,
            0,
            0,
            f'=IF(OR(E{idx}="",G{idx}=""),"",E{idx}*G{idx})',
            f'=IF(OR(E{idx}="",E{idx}=0,F{idx}=""),"",ROUNDUP(F{idx}/E{idx},0))',
            f'=IF(OR(D{idx}="",E{idx}=""),"",(D{idx}*E{idx})-F{idx})',
            "Activa",
        ]
        for col, val in enumerate(vals, start=1):
            c = ws_rif.cell(row=idx, column=col, value=val)
            c.border = cell_border
            c.fill = fill_input if col in (3, 4, 5, 6, 7) else (fill_ivory if col in (8, 9, 10) else fill_white)
            c.font = font_input if col in (3, 4, 5, 6, 7) else (font_bold if col in (8, 10) else font_body)
            c.alignment = Alignment(vertical="center", horizontal="right" if col in (4, 5, 6, 7, 8, 9, 10) else "left")
            if col == 3:
                c.number_format = DATE_FMT
            elif col in (5, 6, 8, 10):
                c.number_format = COP_FMT
            elif col == 11:
                c.alignment = Alignment(horizontal="center", vertical="center")

    for r in range(4 + len(raffle_items), 24):
        ws_rif.cell(row=r, column=8, value=f'=IF(OR(E{r}="",G{r}=""),"",E{r}*G{r})').number_format = COP_FMT
        ws_rif.cell(row=r, column=9, value=f'=IF(OR(E{r}="",E{r}=0,F{r}=""),"",ROUNDUP(F{r}/E{r},0))')
        ws_rif.cell(row=r, column=10, value=f'=IF(OR(D{r}="",E{r}=""),"",(D{r}*E{r})-F{r})').number_format = COP_FMT
        for col in (3, 4, 5, 6, 7):
            ws_rif.cell(row=r, column=col).fill = fill_input
        ws_rif.cell(row=r, column=3).number_format = DATE_FMT
        ws_rif.cell(row=r, column=5).number_format = COP_FMT
        ws_rif.cell(row=r, column=6).number_format = COP_FMT
        for col in range(1, 12):
            ws_rif.cell(row=r, column=col).border = cell_border

    dv_restado.add("K4:K23")
    ws_rif.freeze_panes = "A4"

    # ---------------------------------------------------------
    # HOJA 6: WhatsApp & Guia
    # ---------------------------------------------------------
    ws_wa = wb.create_sheet("WhatsApp y Guia")
    ws_wa.views.sheetView[0].showGridLines = False
    apply_banner(
        ws_wa,
        3,
        "Guía de uso y plantillas para WhatsApp Business",
        f"Copia y pega estas respuestas rápidas en WhatsApp Business (+{wa_num}) para automatizar la atención inicial.",
    )
    style_header_row(ws_wa, 3, ["Atajo / Tipo", "Cuándo usar", "Texto sugerido (copiar y pegar)"], [22, 26, 72])

    templates = [
        (
            "Mensaje de bienvenida",
            "Primer mensaje de cliente nuevo",
            "¡Hola! Bienvenido a Pura Gema · Esmeraldas de Boyacá (Chivor y Coscuez) y joyería 18k. Todas nuestras piezas se entregan con su certificado geológico respectivo y envío asegurado en Colombia. ¿Buscas una gema suelta, joya en oro 18k, pieza a medida o boleta de rifa?",
        ),
        (
            "Mensaje de ausencia",
            "Fuera de horario laboral",
            "¡Gracias por escribir a Pura Gema! En este momento estamos fuera de horario, pero puedes revisar el catálogo y precios en COP aquí: https://metalheadxqsi.github.io/pura-gema/ — Te responderemos apenas retomemos atención.",
        ),
        (
            "/certificado",
            "Preguntas por autenticidad o F1",
            "Todas nuestras esmeraldas y joyas se entregan con su certificado geológico respectivo. Declaramos de forma transparente el origen (Chivor o Coscuez, Boyacá), el tratamiento F1 en aceite de palma (o bruto natural), quilates y peso en gramos.",
        ),
        (
            "/envios",
            "Preguntas de domicilio y garantía",
            "Realizamos envíos asegurados a todo el país (24–72 h en ciudades principales). En compras desde $1.500.000 COP el envío asegurado es gratuito. Garantizamos autenticidad de gema y ley del oro 18k, con ajuste de talla de primer año en oro macizo.",
        ),
        (
            "/rifa",
            "Consultas de rifa Lotería de Boyacá",
            "Nuestra dinámica de rifas toma las cifras acordadas del sorteo oficial de la Lotería de Boyacá (sábados). Por aquí te compartimos los números disponibles, valor de boleta en COP y cómo reservar la tuya.",
        ),
        (
            "/medida",
            "Solicitudes personalizadas",
            "¡Claro que sí! Para cotizar tu pieza a medida cuéntanos: (1) si prefieres tono Chivor (verde azulado) o Coscuez (verde cálido), (2) oro macizo 18k u oro laminado 18k, y (3) presupuesto aproximado en COP. Entrega en 8–15 días hábiles con certificado geológico respectivo.",
        ),
    ]

    for idx, (shortcut, when, body) in enumerate(templates, start=4):
        ws_wa.row_dimensions[idx].height = 54
        c1 = ws_wa.cell(row=idx, column=1, value=shortcut)
        c2 = ws_wa.cell(row=idx, column=2, value=when)
        c3 = ws_wa.cell(row=idx, column=3, value=body)
        for c in (c1, c2, c3):
            c.border = cell_border
            c.alignment = Alignment(vertical="center", wrap_text=True)
        c1.font = font_bold
        c1.fill = fill_sage
        c2.font = font_body
        c2.fill = fill_ivory
        c3.font = font_body
        c3.fill = fill_white

    ws_wa.freeze_panes = "A4"

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    wb.save(OUT_PATH)
    return OUT_PATH


if __name__ == "__main__":
    output = build_workbook()
    print(f"✔ Archivo Excel generado en: {output}")
