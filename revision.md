# Revisión Weather CLI

- [x] **Colores:** definidos con `styleText` de `node:util`: cian (menú completo), amarillo (temperatura), verde (éxito) y rojo (errores y avisos). Se desactivan automáticamente sin terminal o con `NO_COLOR`.
- [ ] **Tests:** no existen; conviene al menos probar storage y las APIs con mocks.
- [ ] **Binario:** compila bien; revisar que `./weather` guarde datos en `~/.config/weather-cli/`.
- [ ] **Escalabilidad:** ¿qué tan fácil será expandir con nuevas funcionalidades?
- [ ] **Carga:** ¿hay estado de carga en las tareas asíncronas?