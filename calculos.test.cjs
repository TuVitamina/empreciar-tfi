const { test } = require("node:test");
const assert = require("node:assert/strict");
const { calcular, mensualizar, leerNumero, agruparCostos } = require("./calculos.js");

test("agrupa importes mensuales por categoría o tipo y obtiene su participación", () => {
  const gastos = [
    { categoria: "Alquiler", tipo: "Fijo", importe: "120000", frecuencia: "anual" },
    { categoria: "Comisiones", tipo: "Variable", importe: "5000", frecuencia: "mensual" },
    { categoria: "alquiler", tipo: "Fijo", importe: "5000", frecuencia: "mensual" }
  ];
  assert.deepEqual(agruparCostos(gastos, "categoria"), [
    { etiqueta: "Alquiler", valor: 15000, proporcion: 0.75 },
    { etiqueta: "Comisiones", valor: 5000, proporcion: 0.25 }
  ]);
  assert.equal(agruparCostos(gastos, "tipo")[0].etiqueta, "Fijo");
  assert.equal(agruparCostos([{ categoria: "Otros", importe: "0" }], "categoria")[0].proporcion, 0);
  assert.deepEqual(agruparCostos([], "categoria"), []);
});

test("convierte todas las frecuencias del costo de vida a importes mensuales", () => {
  assert.equal(mensualizar({ importe: "120000", frecuencia: "anual" }), 10000);
  assert.equal(mensualizar({ importe: "60000", frecuencia: "semestral" }), 10000);
  assert.equal(mensualizar({ importe: "10000", frecuencia: "mensual" }), 10000);
  assert.equal(mensualizar({ importe: "5000", frecuencia: "quincenal" }), 10000);
});

const caso = {
  vida: [{ importe: "420000" }],
  operativos: [{ importe: "120000" }],
  horasDia: "5", dias: "18", margen: "30",
  ofertas: [{ horas: "2,5", materiales: "4500" }, { horas: "1", materiales: "0" }]
};

test("reproduce la relación entre las cuatro hojas del Kit", () => {
  const r = calcular(caso);
  assert.equal(r.mensual, 540000);
  assert.equal(r.horasMes, 90);
  assert.equal(r.tarifa, 6000);
  assert.equal(r.diario, 30000);
  assert.equal(r.tarifaMargen.toFixed(2), "8571.43");
  assert.equal(r.ofertas[0].precio.toFixed(2), "25928.57");
  assert.equal(r.ofertas[1].precio.toFixed(2), "8571.43");
});

test("con margen cero el precio base del caso es 19500", () => {
  assert.equal(calcular({ ...caso, margen: "0" }).ofertas[0].precio, 19500);
});

test("los importes anuales se prorratean y los registros incompletos se detectan", () => {
  assert.equal(mensualizar({ importe: "240000", frecuencia: "anual" }), 20000);
  assert.equal(calcular({ ...caso, operativos: [{ importe: "" }] }).tarifa, null);
  assert.equal(calcular({ ...caso, operativos: [{ importe: "0" }] }).operativos, 0);
});

test("horas, decimales y margen fuera de rango", () => {
  for (const horasDia of ["", "0", "25"]) assert.equal(calcular({ ...caso, horasDia }).tarifa, null);
  assert.equal(calcular({ ...caso, dias: "18,5" }).tarifa, null);
  assert.equal(calcular({ ...caso, margen: "100" }).tarifaMargen, null);
  assert.equal(leerNumero("1.200"), null);
  assert.equal(leerNumero("2,50"), 2.5);
});
