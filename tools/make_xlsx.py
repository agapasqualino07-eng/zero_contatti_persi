from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule
from openpyxl.comments import Comment
from openpyxl.worksheet.properties import PageSetupProperties

import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "risorse", "parco-auto-zero-contatti-persi.xlsx")
F = "Arial"
INK = "0F172A"; GREEN = "15803D"; LINE = "E2E8F0"; MUTED = "475569"
hdr_font = Font(name=F, bold=True, color="FFFFFF", size=10)
hdr_fill = PatternFill("solid", fgColor=INK)
body = Font(name=F, size=10)
ex_font = Font(name=F, size=10, italic=True, color="94A3B8")
thin = Side(style="thin", color=LINE)
border = Border(bottom=thin)
LAST = 500  # righe disponibili

wb = Workbook()

# ---------- Istruzioni ----------
ws = wb.active
ws.title = "Istruzioni"
ws.sheet_view.showGridLines = False
ws.column_dimensions["A"].width = 3
ws.column_dimensions["B"].width = 28
ws.column_dimensions["C"].width = 90
ws["B2"] = "Parco auto: file di Zero contatti persi"
ws["B2"].font = Font(name=F, bold=True, size=16, color=INK)
ws["B3"] = "L'assistente risponde ai tuoi clienti usando solo ciò che scrivi qui. Se un dato manca, lo dice e passa il cliente al tuo venditore."
ws["B3"].font = Font(name=F, size=10, color=MUTED)
rows = [
    ("Cosa compilare", None),
    ("1. Foglio «Venditori»", "Scrivi nome, telefono WhatsApp e orari di ogni venditore (una riga a testa). Servono per l'avviso con il riepilogo del cliente."),
    ("2. Foglio «Parco auto»", "Una riga per ogni auto. Le colonne con menu a tendina si scelgono con il mouse. Puoi incollare più righe insieme."),
    ("3. Prezzo", "Scrivi il prezzo di vendita in euro. Se il prezzo manca, l'assistente non lo comunica e passa il cliente al tuo venditore. Non inventa mai un prezzo."),
    ("4. Stato", "Disponibile, Prenotata o Venduta. Cambi lo stato appena l'auto cambia: non propongo le auto vendute."),
    ("5. Note interne", "Non vengono mai comunicate ai clienti. Usi questa colonna per appunti tra venditori."),
    ("Prima di iniziare", None),
    ("Riga di esempio", "La prima riga di «Parco auto» e di «Venditori» è un esempio in grigio (codice ESEMPIO-1). Cancellala o sovrascrivila con i tuoi dati."),
    ("Foglio «Riepilogo»", "Si calcola da solo: quante auto sono disponibili, prenotate, vendute e quante disponibili non hanno il prezzo. Non va compilato."),
    ("Come consegnarcelo", "Puoi rimandarcelo così com'è oppure caricarlo su Google Drive (File, Importa) e condividerlo con noi. Lo teniamo aggiornato insieme."),
    ("Limiti", f"Il foglio è pronto per {LAST - 1} auto. Per averne di più, copi la formattazione dell'ultima riga."),
    ("Privacy", "Non inserisca dati personali di clienti: questo file contiene solo auto e venditori."),
]
r = 5
for k, v in rows:
    if v is None:
        ws.cell(r, 2, k).font = Font(name=F, bold=True, size=11, color=GREEN)
        r += 1
        continue
    c = ws.cell(r, 2, k); c.font = Font(name=F, bold=True, size=10); c.alignment = Alignment(vertical="top")
    d = ws.cell(r, 3, v); d.font = body; d.alignment = Alignment(wrap_text=True, vertical="top")
    ws.row_dimensions[r].height = 30
    r += 1
ws.cell(r + 1, 2, "Legenda").font = Font(name=F, bold=True, size=10)
leg = ws.cell(r + 1, 3, "Intestazione scura = nome della colonna, non si modifica. Righe in grigio corsivo = esempi da cancellare. Cella rossa = manca il prezzo di un'auto disponibile.")
leg.font = body; leg.alignment = Alignment(wrap_text=True); ws.row_dimensions[r + 1].height = 30

# ---------- Elenchi (nascosto) ----------
el = wb.create_sheet("Elenchi")
lists = {
    "A": ("Stato", ["Disponibile", "Prenotata", "Venduta"]),
    "B": ("Alimentazione", ["Benzina", "Diesel", "GPL", "Metano", "Ibrida", "Elettrica"]),
    "C": ("Cambio", ["Manuale", "Automatico"]),
    "D": ("SiNo", ["Sì", "No"]),
}
for col, (h, vals) in lists.items():
    el[f"{col}1"] = h
    for i, v in enumerate(vals, start=2):
        el[f"{col}{i}"] = v
el.sheet_state = "hidden"

# ---------- Venditori ----------
sv = wb.create_sheet("Venditori", 1)
heads_v = ["Nome venditore", "Telefono WhatsApp", "Giorni e orari", "Note"]
widths_v = [26, 22, 34, 40]
for i, (h, w) in enumerate(zip(heads_v, widths_v), start=1):
    c = sv.cell(1, i, h); c.font = hdr_font; c.fill = hdr_fill
    c.alignment = Alignment(vertical="center", wrap_text=True)
    sv.column_dimensions[c.column_letter].width = w
sv.row_dimensions[1].height = 26
ex_v = ["ESEMPIO-1 Mario Rossi", "+39 333 1234567", "Lun-Sab 9:00-19:00", "Cancellare o sovrascrivere questa riga"]
for i, v in enumerate(ex_v, start=1):
    c = sv.cell(2, i, v); c.font = ex_font
for rr in range(2, 22):
    for cc in range(1, 5):
        sv.cell(rr, cc).border = border
        if rr > 2: sv.cell(rr, cc).font = body
sv.freeze_panes = "A2"

# ---------- Parco auto ----------
ws2 = wb.create_sheet("Parco auto", 1)
cols = [
    ("Codice interno", 16), ("Stato", 14), ("Marca", 16), ("Modello", 18), ("Versione", 22),
    ("Anno", 8), ("Km", 11), ("Alimentazione", 15), ("Cambio", 13), ("Prezzo (€)", 13),
    ("Finanziabile", 13), ("Link annuncio", 34), ("Venditore", 24),
    ("Note interne (mai comunicate ai clienti)", 38),
]
for i, (h, w) in enumerate(cols, start=1):
    c = ws2.cell(1, i, h); c.font = hdr_font; c.fill = hdr_fill
    c.alignment = Alignment(vertical="center", wrap_text=True)
    ws2.column_dimensions[c.column_letter].width = w
ws2.row_dimensions[1].height = 34
example = ["ESEMPIO-1", "Disponibile", "Volkswagen", "Golf", "1.6 TDI Business", 2018, 98000,
           "Diesel", "Manuale", 12900, "Sì", "https://www.subito.it/... (link del tuo annuncio)",
           "ESEMPIO-1 Mario Rossi", "Cancellare o sovrascrivere questa riga"]
for i, v in enumerate(example, start=1):
    ws2.cell(2, i, v).font = ex_font
for rr in range(2, LAST + 1):
    for cc in range(1, len(cols) + 1):
        c = ws2.cell(rr, cc)
        c.border = border
        if rr > 2: c.font = body
    ws2.cell(rr, 6).number_format = "0"
    ws2.cell(rr, 7).number_format = "#,##0"
    ws2.cell(rr, 10).number_format = '#,##0 "€"'
ws2.freeze_panes = "C2"
ws2.auto_filter.ref = f"A1:N{LAST}"

def dv_list(formula, rng, title, msg):
    dv = DataValidation(type="list", formula1=formula, allow_blank=True, showErrorMessage=True,
                        errorTitle=title, error=msg)
    ws2.add_data_validation(dv); dv.add(rng)

dv_list("=Elenchi!$A$2:$A$4", f"B2:B{LAST}", "Stato non valido", "Scegli Disponibile, Prenotata o Venduta.")
dv_list("=Elenchi!$B$2:$B$7", f"H2:H{LAST}", "Alimentazione non valida", "Scegli un valore dal menu.")
dv_list("=Elenchi!$C$2:$C$3", f"I2:I{LAST}", "Cambio non valido", "Scegli Manuale o Automatico.")
dv_list("=Elenchi!$D$2:$D$3", f"K2:K{LAST}", "Valore non valido", "Scegli Sì o No.")
dv_list("=Venditori!$A$2:$A$21", f"M2:M{LAST}", "Venditore non trovato", "Scegli un nome scritto nel foglio Venditori.")
for rng, typ, op, f1, f2, title, msg in [
    (f"F2:F{LAST}", "whole", "between", 1980, 2030, "Anno non valido", "Scrivi un anno tra 1980 e 2030."),
    (f"G2:G{LAST}", "whole", "greaterThanOrEqual", 0, None, "Km non validi", "Scrivi i chilometri come numero intero, senza punti."),
    (f"J2:J{LAST}", "decimal", "greaterThanOrEqual", 0, None, "Prezzo non valido", "Scrivi il prezzo come numero, senza il simbolo dell'euro."),
]:
    dv = DataValidation(type=typ, operator=op, formula1=str(f1), formula2=(str(f2) if f2 is not None else None),
                        allow_blank=True, showErrorMessage=True, errorTitle=title, error=msg)
    ws2.add_data_validation(dv); dv.add(rng)

# formattazione condizionale
ws2.conditional_formatting.add(f"A3:N{LAST}", FormulaRule(formula=['$B3="Venduta"'], font=Font(name=F, color="94A3B8", strike=True)))
ws2.conditional_formatting.add(f"A3:N{LAST}", FormulaRule(formula=['$B3="Prenotata"'], fill=PatternFill("solid", bgColor="FEF3C7")))
ws2.conditional_formatting.add(f"J3:J{LAST}", FormulaRule(formula=['AND($B3="Disponibile",$J3="")'], fill=PatternFill("solid", bgColor="FECACA")))
ws2["J1"].comment = Comment("Se il prezzo è vuoto, l'assistente non lo comunica e passa il cliente al tuo venditore.", "Zero contatti persi")

# ---------- Riepilogo ----------
rs = wb.create_sheet("Riepilogo", 2)
rs.sheet_view.showGridLines = False
rs.column_dimensions["A"].width = 3; rs.column_dimensions["B"].width = 42; rs.column_dimensions["C"].width = 14
rs["B2"] = "Riepilogo"; rs["B2"].font = Font(name=F, bold=True, size=16, color=INK)
rs["B3"] = "Si calcola da solo. Le righe di esempio (codice ESEMPIO-...) non vengono contate."
rs["B3"].font = Font(name=F, size=10, color=MUTED)
P = "'Parco auto'"
items = [
    ("Auto disponibili", f'=COUNTIFS({P}!$B$2:$B${LAST},"Disponibile",{P}!$A$2:$A${LAST},"<>ESEMPIO*")'),
    ("Auto prenotate", f'=COUNTIFS({P}!$B$2:$B${LAST},"Prenotata",{P}!$A$2:$A${LAST},"<>ESEMPIO*")'),
    ("Auto vendute", f'=COUNTIFS({P}!$B$2:$B${LAST},"Venduta",{P}!$A$2:$A${LAST},"<>ESEMPIO*")'),
    ("Disponibili senza prezzo (da completare)", f'=COUNTIFS({P}!$B$2:$B${LAST},"Disponibile",{P}!$J$2:$J${LAST},"",{P}!$A$2:$A${LAST},"<>ESEMPIO*")'),
    ("Disponibili senza link all'annuncio", f'=COUNTIFS({P}!$B$2:$B${LAST},"Disponibile",{P}!$L$2:$L${LAST},"",{P}!$A$2:$A${LAST},"<>ESEMPIO*")'),
]
for i, (k, f) in enumerate(items, start=5):
    a = rs.cell(i, 2, k); a.font = body; a.border = border
    b = rs.cell(i, 3, f); b.font = Font(name=F, bold=True, size=11); b.number_format = "0"; b.border = border
    b.alignment = Alignment(horizontal="right")

for s in wb.worksheets:
    s.sheet_properties.tabColor = GREEN if s.title in ("Parco auto",) else INK
wb.active = wb.sheetnames.index("Parco auto")
for s in wb.worksheets:
    s.sheet_view.tabSelected = (s.title == "Parco auto")
for s_ in wb.worksheets:
    s_.page_setup.orientation = "landscape"
    s_.page_setup.fitToWidth = 1
    s_.page_setup.fitToHeight = 0
    s_.sheet_properties.pageSetUpPr = PageSetupProperties(fitToPage=True)
wb.save(OUT)
print("saved", OUT, wb.sheetnames)
