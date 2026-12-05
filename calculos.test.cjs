const { test } = require("node:test");
const assert = require("node:assert/strict");
const { leerNumero, calcular } = require("./calculos.js");

const caso = { vida: "420000", operativos: "120000", horasMes: "90", horasOferta: "2,5", directos: "4500" };

test("caso de referencia y traspaso entre módulos", () => {
  assert.deepEqual(calcular(caso), {
    vida: 420000, operativos: 120000, mensual: 540000, tarifa: 6000,
    directos: 4500, trabajo: 15000, precio: 19500
  });
});

test("menos horas facturables y mismos costos", () => {
  const resultado = calcular({ ...caso, horasMes: "60" });
  assert.equal(resultado.tarifa, 9000);
  assert.equal(resultado.precio, 27000);
});

test("distingue falta de datos de un importe cero", () => {
  for (const horasMes of ["", "0", "-1"]) {
    assert.equal(calcular({ ...caso, horasMes }).tarifa, null);
    assert.equal(calcular({ ...caso, horasMes }).precio, null);
  }
  assert.equal(calcular({ ...caso, directos: "" }).precio, null);
  assert.equal(calcular({ ...caso, directos: "0" }).precio, 15000);
});

test("acepta decimales locales y rechaza separadores de miles", () => {
  assert.equal(leerNumero("2,50"), 2.5);
  assert.equal(leerNumero("2.50"), 2.5);
  for (const entrada of ["1.200", "Infinity", "1e4", "10,001", "9999999999"]) {
    assert.equal(leerNumero(entrada), null);
  }
});
