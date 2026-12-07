// Registra el service worker en producción. En desarrollo no: Vite recarga módulos y la caché estorbaría.
export function registrarServiceWorker() {
  if (!('serviceWorker' in navigator) || import.meta.env.DEV) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Sin SW el sitio funciona igual (solo pierde el modo offline): no se interrumpe a la usuaria.
    });
  });
}
