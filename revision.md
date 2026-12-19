# Revisión Weather CLI

- [x] **Colores:** definidos con `styleText` de `node:util`: cian (menú completo), amarillo (temperatura), verde (éxito) y rojo (errores y avisos). Se desactivan automáticamente sin terminal o con `NO_COLOR`.
- [ ] **Tests:** no existen; conviene al menos probar storage y las APIs con mocks.
- [ ] **Escalabilidad:** ¿qué tan fácil será expandir con nuevas funcionalidades?
- [ ] **Carga:** ¿hay estado de carga en las tareas asíncronas?
- [x] **Forecast:** opción 6 del menú: pronóstico de 7 días (`forecast_days=7`) por ciudad elegida de la lista, en tabla con Día, Estado, Máx., Mín., Lluvia y Viento; temperaturas en amarillo.