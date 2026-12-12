"use strict";

function leerNumero(texto) {
  const limpio = String(texto ?? "").trim();
  if (!/^\d+(?:[,.]\d{1,2})?$/.test(limpio)) return null;
  const numero = Number(limpio.replace(",", "."));
  return numero <= 999999999 ? numero : null;
}

function mensualizar(registro) {
  const importe = leerNumero(registro.importe);
  if (importe === null) return null;
  if (registro.frecuencia === "anual") return importe / 12;
  if (registro.frecuencia === "semestral") return importe / 6;
  if (registro.frecuencia === "quincenal") return importe * 2;
  return importe;
}

function sumarRegistros(registros) {
  if (!registros.length || registros.some(registro => mensualizar(registro) === null)) return null;
  return registros.reduce((total, registro) => total + mensualizar(registro), 0);
}

function agruparCostos(registros, atributo) {
  const grupos = new Map();
  for (const registro of registros) {
    const etiqueta = registro[atributo]?.trim();
    const valor = mensualizar(registro);
    if (!etiqueta || valor === null) continue;
    const clave = etiqueta.toLocaleLowerCase("es-AR");
    if (!grupos.has(clave)) grupos.set(clave, { etiqueta, valor: 0 });
    grupos.get(clave).valor += valor;
  }
  const resultado = [...grupos.values()];
  const total = resultado.reduce((suma, grupo) => suma + grupo.valor, 0);
  return resultado.map(grupo => ({ ...grupo, proporcion: total > 0 ? grupo.valor / total : 0 }));
}

function calcularOferta(oferta, tarifaMargen) {
  const horas = leerNumero(oferta.horas);
  const materiales = leerNumero(String(oferta.materiales ?? "").trim() || "0");
  const trabajo = tarifaMargen !== null && horas !== null ? tarifaMargen * horas : null;
  const precio = trabajo !== null && materiales !== null ? trabajo + materiales : null;
  return { ...oferta, trabajo, materiales, precio };
}

function calcular(datos) {
  const vida = sumarRegistros(datos.vida);
  const operativos = sumarRegistros(datos.operativos);
  const mensual = vida !== null && operativos !== null ? vida + operativos : null;
  const horasDia = leerNumero(datos.horasDia);
  const dias = leerNumero(datos.dias);
  const margen = leerNumero(datos.margen);
  const horasMes = horasDia > 0 && horasDia <= 24 && Number.isInteger(dias) && dias > 0 && dias <= 31
    ? horasDia * dias : null;
  const tarifa = mensual !== null && horasMes !== null ? mensual / horasMes : null;
  const tarifaMargen = tarifa !== null && margen !== null && margen < 100 ? tarifa / (1 - margen / 100) : null;
  const diario = tarifa === null ? null : tarifa * horasDia;
  const diferencia = tarifaMargen === null ? null : tarifaMargen - tarifa;
  const ofertas = datos.ofertas.map(oferta => calcularOferta(oferta, tarifaMargen));
  return { vida, operativos, mensual, horasMes, tarifa, tarifaMargen, diario, diferencia, ofertas };
}

if (typeof module !== "undefined") module.exports = { leerNumero, mensualizar, sumarRegistros, agruparCostos, calcularOferta, calcular };
