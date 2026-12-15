// Parte Mensual (paso 4 del recorrido, la feature insignia): las columnas del libro por niñas y varones,
// la comprobación contra la matrícula y el botón Imprimir. El cálculo es del dominio (calcularParteMensual).
import { consultarParteDelMes } from "../../application/consultarParteDelMes.js";
import { el, reemplazarContenido } from "../components/dom.js";
import {
  leerMesDeLaUrl,
  mesParaLaUrl,
  mesYAnio,
} from "../components/formato.js";
import { mesPorDefecto } from "../components/mesPorDefecto.js";
import { iniciarPortal, MENSAJE_SIN_DATOS } from "../components/portal.js";
import { crearRepos } from "../components/repos.js";
import { aviso, filaMovimiento, filaVacia } from "../components/vistas.js";

const resultado = document.querySelector("#resultado-parte");

function filaDelLibro({ concepto, operador = "", valores, clase = null }) {
  return el(
    "tr",
    { class: clase },
    el(
      "th",
      { scope: "row" },
      el("span", { class: "operador", "aria-hidden": "true" }, operador),
      concepto,
    ),
    el("td", {}, valores.F),
    el("td", {}, valores.M),
  );
}

function tablaDelLibro(mes, parte) {
  return el(
    "section",
    { class: "libro", "aria-labelledby": "titulo-libro" },
    el(
      "h2",
      { id: "titulo-libro", class: "libro-titulo" },
      `Parte Mensual de ${mesYAnio(mes)}`,
      el("span", {}, "CEPB Dr. Miguel Paz Barahona · San Pedro Sula"),
    ),
    el(
      "div",
      { class: "libro-tabla" },
      el(
        "table",
        {},
        el(
          "caption",
          { class: "solo-lectores" },
          `Movimiento de matrícula de ${mesYAnio(mes)} por niñas y varones`,
        ),
        el(
          "thead",
          {},
          el(
            "tr",
            {},
            el("th", { scope: "col" }, "Concepto"),
            el("th", { scope: "col", class: "columna-ninas" }, "Niñas"),
            el("th", { scope: "col", class: "columna-varones" }, "Varones"),
          ),
        ),
        el(
          "tbody",
          {},
          filaDelLibro({
            concepto: "Matrícula inicial",
            valores: parte.inicial,
          }),
          filaDelLibro({
            concepto: "Ingresos",
            operador: "+",
            valores: parte.ingresos,
          }),
          filaDelLibro({
            concepto: "Egresos",
            operador: "−",
            valores: parte.egresos,
          }),
          filaDelLibro({
            concepto: "Traslados",
            operador: "−",
            valores: parte.traslados,
          }),
          filaDelLibro({
            concepto: "Matrícula final",
            operador: "=",
            valores: parte.final,
            clase: "fila-final",
          }),
        ),
        el(
          "tfoot",
          {},
          filaDelLibro({
            concepto: "Matrícula activa hoy",
            valores: parte.matricula,
          }),
          el(
            "tr",
            {},
            el("th", { scope: "row" }, "Total final"),
            el("td", { colspan: 2 }, parte.total.final),
          ),
        ),
      ),
    ),
  );
}

function comprobacion(mes, parte) {
  return parte.cuadra
    ? aviso(
        "exito",
        "0 diferencias con la matrícula",
        el(
          "p",
          {},
          `El final de ${mesYAnio(mes)} coincide con los alumnos activos, por niñas y por varones.`,
        ),
      )
    : aviso(
        "error",
        "Hay diferencias con la matrícula",
        el("p", {}, "Revisá los movimientos del mes antes de imprimir."),
      );
}

function botonImprimir() {
  const boton = el(
    "button",
    { class: "boton", type: "button" },
    "Imprimir el parte",
  );
  boton.addEventListener("click", () => globalThis.print());
  return el("div", { class: "acciones no-imprimir" }, boton);
}

function dibujarParte(mes, parte) {
  const movimientos = parte.movimientos.length
    ? parte.movimientos.map(filaMovimiento)
    : [filaVacia("No hubo ingresos, egresos ni traslados en el mes.")];
  return [
    comprobacion(mes, parte),
    tablaDelLibro(mes, parte),
    botonImprimir(),
    el("h2", {}, "Movimientos del mes"),
    el("ul", { class: "lista" }, movimientos),
  ];
}

function dibujarFaltaCerrar(mes, faltaCerrar) {
  return aviso(
    "alerta",
    `Falta cerrar el parte de ${mesYAnio(faltaCerrar)}`,
    el(
      "p",
      {},
      `El inicial de ${mesYAnio(mes)} es el final del mes anterior, y ese parte todavía no está cerrado.`,
    ),
    el(
      "p",
      {},
      el(
        "a",
        {
          class: "boton boton-secundario",
          href: `/admin/parte?mes=${mesParaLaUrl(faltaCerrar)}`,
        },
        `Ver ${mesYAnio(faltaCerrar)}`,
      ),
    ),
  );
}

async function cargarParte() {
  const mes =
    leerMesDeLaUrl(new URLSearchParams(location.search).get("mes")) ??
    mesPorDefecto();
  document.querySelector("#mes").value = mesParaLaUrl(mes);
  document.title = `Parte Mensual de ${mesYAnio(mes)} · Sunshine Garden`;

  try {
    const { parte, faltaCerrar } = await consultarParteDelMes({
      ...crearRepos(),
      ...mes,
    });
    reemplazarContenido(
      resultado,
      parte ? dibujarParte(mes, parte) : dibujarFaltaCerrar(mes, faltaCerrar),
    );
  } catch (error) {
    console.error(error);
    reemplazarContenido(
      resultado,
      aviso("error", "Sin conexión", el("p", {}, MENSAJE_SIN_DATOS)),
    );
  }
}

if (await iniciarPortal()) await cargarParte();
