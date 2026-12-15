// Construye nodos con textContent, nunca con innerHTML: los nombres vienen de la base y no deben poder
// inyectar HTML (XSS). Un hijo puede ser texto, número, un nodo o null (se ignora).
const estaVacio = (valor) => valor === null || valor === undefined || valor === false;

export function el(etiqueta, atributos = {}, ...hijos) {
  const nodo = document.createElement(etiqueta);
  for (const [nombre, valor] of Object.entries(atributos)) {
    if (!estaVacio(valor)) nodo.setAttribute(nombre, String(valor));
  }
  for (const hijo of hijos.flat().filter((h) => !estaVacio(h))) {
    nodo.append(hijo instanceof Node ? hijo : String(hijo));
  }
  return nodo;
}

export function reemplazarContenido(contenedor, ...hijos) {
  contenedor.replaceChildren(...hijos.flat().filter(Boolean));
}
