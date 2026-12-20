import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { cercaAuto, leggiListino } from "../src/listino.ts";
import { SEGRETO, listinoProva } from "./aiuto.ts";

test("le righe di esempio e le righe vuote non vengono lette", () => {
  const l = listinoProva();
  assert.ok(!l.auto.some((a) => a.codice.startsWith("ESEMPIO")));
  assert.ok(!l.venditori.some((v) => v.nome.startsWith("ESEMPIO")));
  assert.equal(l.venditori.length, 2);
});

test("le note interne non vengono mai caricate", () => {
  assert.ok(!JSON.stringify(listinoProva()).includes(SEGRETO));
});

test("stato non valido: auto scartata con avviso", () => {
  const l = listinoProva();
  assert.ok(!l.auto.some((a) => a.codice === "A108"));
  assert.ok(l.avvisi.some((a) => a.includes("Opel Corsa")));
});

test("prezzo scritto come testo all'italiana", () => {
  assert.equal(listinoProva().auto.find((a) => a.codice === "A102")?.prezzo, 21500);
});

test("prezzo vuoto resta vuoto", () => {
  assert.equal(listinoProva().auto.find((a) => a.codice === "A103")?.prezzo, undefined);
});

test("ricerca per modello, per marca e con l'anno", () => {
  const l = listinoProva();
  assert.deepEqual(cercaAuto(l, "Vorrei info sulla golf").map((a) => a.codice), ["A101", "A102"]);
  assert.deepEqual(cercaAuto(l, "golf del 2021").map((a) => a.codice), ["A102"]);
  assert.deepEqual(cercaAuto(l, "avete una JEEP?").map((a) => a.codice), ["A107"]);
  assert.deepEqual(cercaAuto(l, "buongiorno"), []);
});

test("l'Excel regalo vuoto si legge senza errori (solo righe di esempio)", async () => {
  const percorso = fileURLToPath(new URL("../../risorse/parco-auto-zero-contatti-persi.xlsx", import.meta.url));
  const l = await leggiListino(percorso);
  assert.equal(l.auto.length, 0);
  assert.equal(l.venditori.length, 0);
  assert.ok(l.avvisi.some((a) => a.includes("Nessun venditore")));
});
