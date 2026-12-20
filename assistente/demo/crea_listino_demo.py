"""Crea demo/listino-demo.xlsx partendo dall'Excel regalo (stesso formato), con auto e venditori inventati.
Uso: python3 demo/crea_listino_demo.py"""
import os
from openpyxl import load_workbook

QUI = os.path.dirname(os.path.abspath(__file__))
MODELLO = os.path.join(QUI, "..", "..", "risorse", "parco-auto-zero-contatti-persi.xlsx")
USCITA = os.path.join(QUI, "listino-demo.xlsx")

venditori = [
    ("Marco Demo", "+39 000 0000001", "Lun-Sab 9:00-13:00, 15:30-19:30"),
    ("Giulia Demo", "+39 000 0000002", "Lun-Ven 9-13, 15-19; Sab 9-13"),
]
# codice, stato, marca, modello, versione, anno, km, alimentazione, cambio, prezzo, finanziabile, link, venditore, note interne
auto = [
    ("A101", "Disponibile", "Volkswagen", "Golf", "1.6 TDI Business", 2018, 98000, "Diesel", "Manuale", 12900, "Sì", "https://esempio.invalid/golf-2018", "Marco Demo", "Margine 1.500, trattabile fino a 12.000"),
    ("A102", "Disponibile", "Volkswagen", "Golf", "1.5 TSI Life", 2021, 41000, "Benzina", "Automatico", 21500, "Sì", None, "Giulia Demo", "Arrivata da permuta"),
    ("A103", "Disponibile", "Fiat", "Panda", "1.2 Easy", 2019, 63000, "Benzina", "Manuale", None, "Sì", None, "Marco Demo", "Prezzo da decidere col titolare"),
    ("A104", "Disponibile", "Fiat", "500X", "1.6 MultiJet Cross", 2020, 72000, "Diesel", "Manuale", 16400, "Sì", None, "Giulia Demo", None),
    ("A105", "Prenotata", "Toyota", "Yaris", "1.5 Hybrid Active", 2022, 28000, "Ibrida", "Automatico", 18900, "Sì", None, "Marco Demo", "Caparra versata"),
    ("A106", "Venduta", "Ford", "Fiesta", "1.1 Plus", 2019, 54000, "Benzina", "Manuale", 10900, "Sì", None, "Giulia Demo", None),
    ("A107", "Disponibile", "Jeep", "Renegade", "1.0 T3 Longitude", 2020, 66000, "Benzina", "Manuale", 17800, "No", None, "Marco Demo", "Solo contanti o bonifico"),
]

wb = load_workbook(MODELLO)
v = wb["Venditori"]
for i, riga in enumerate(venditori, start=3):
    for j, val in enumerate(riga, start=1):
        v.cell(i, j, val)
p = wb["Parco auto"]
for i, riga in enumerate(auto, start=3):
    for j, val in enumerate(riga, start=1):
        p.cell(i, j, val)
wb.save(USCITA)
print("Creato", os.path.relpath(USCITA))
