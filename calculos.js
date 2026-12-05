"use strict";

function leerNumero(texto) {
  const limpio = String(texto ?? "").trim();
  if (!/^\d+(?:[,.]\d{1,2})?$/.test(limpio)) return null;
  const numero = Number(limpio.replace(",", "."));
  return Number.isFinite(numero) && numero <= 999999999 ? numero : null;
}

function calcular(datos) {
  const vida = leerNumero(datos.vida);
  const operativos = leerNumero(datos.operativos);
  const horasMes = leerNumero(datos.horasMes);
  const horasOferta = leerNumero(datos.horasOferta);
  const directos = leerNumero(datos.directos);
  const mensual = vida !== null && operativos !== null ? vida + operativos : null;
  const tarifa = mensual !== null && horasMes > 0 ? mensual / horasMes : null;
  const trabajo = tarifa !== null && horasOferta > 0 ? tarifa * horasOferta : null;
  const precio = trabajo !== null && directos !== null ? trabajo + directos : null;
  return { vida, operativos, mensual, tarifa, directos, trabajo, precio };
}

if (typeof module !== "undefined") module.exports = { leerNumero, calcular };
