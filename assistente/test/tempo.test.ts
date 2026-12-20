import { test } from "node:test";
import assert from "node:assert/strict";
import { dataRoma, descriviData, leggiOrari, partiRoma, proponiOrari } from "../src/tempo.ts";

test("ora di Roma corretta con ora solare e legale", () => {
  assert.equal(dataRoma(2026, 12, 21, 10, 0).toISOString(), "2026-12-21T09:00:00.000Z");
  assert.equal(dataRoma(2027, 7, 1, 10, 0).toISOString(), "2027-07-01T08:00:00.000Z");
  assert.equal(descriviData(dataRoma(2026, 12, 26, 9, 30)), "sabato 26 dicembre alle 9:30");
});

test("lettura degli orari dei venditori", () => {
  const o = leggiOrari("Lun-Ven 9-13, 15-19; Sab 9:30-13")!;
  assert.deepEqual(o.get(1), [[540, 780], [900, 1140]]);
  assert.deepEqual(o.get(6), [[570, 780]]);
  assert.equal(o.get(0), undefined);
  assert.ok(leggiOrari("Lunedì-Sabato 9.00-19.00")?.get(3));
  assert.equal(leggiOrari("quando capita"), undefined);
  assert.equal(leggiOrari(""), undefined);
});

test("proposta di due orari in giorni diversi, rispettando gli impegni", () => {
  const o = leggiOrari("Lun-Sab 9-13")!;
  const ora = dataRoma(2026, 12, 21, 9, 0); // lunedì
  const occupato = [{ inizio: dataRoma(2026, 12, 21, 11, 0), fine: dataRoma(2026, 12, 21, 12, 0) }];
  const [a, b] = proponiOrari(ora, o, occupato, 45);
  assert.equal(descriviData(a.inizio), "lunedì 21 dicembre alle 12:00"); // 11:00 occupato, almeno 2 ore di anticipo
  assert.equal(partiRoma(b.inizio).giorno, 22);
});

test("di domenica sera propone dal lunedì", () => {
  const o = leggiOrari("Lun-Sab 9-13")!;
  const [a] = proponiOrari(dataRoma(2026, 12, 20, 21, 0), o, [], 45);
  assert.equal(descriviData(a.inizio), "lunedì 21 dicembre alle 9:00");
});

test("nessuna fascia se l'agenda è piena", () => {
  const o = leggiOrari("Lun 9-10")!;
  const ora = dataRoma(2026, 12, 20, 8, 0);
  const pieno = [{ inizio: ora, fine: dataRoma(2027, 2, 1, 0, 0) }];
  assert.deepEqual(proponiOrari(ora, o, pieno, 45), []);
});
