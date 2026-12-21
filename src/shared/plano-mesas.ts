// Croquis del comedor (100 × 150, sin escala). Cada posición corresponde al orden de alta,
// no al índice en la lista de activas: desactivar una mesa no desplaza las demás.
type Forma = 'larga' | 'ancha' | 'angosta' | 'doble' | 'corta' | 'redonda'
// En pantallas angostas separamos las tres columnas de redondas para poder tocarlas.
const puesto = (x: number, y: number, forma: Forma, xAngosto = x) => ({ x, y, forma, xAngosto })

export const puestos = [
  puesto(66, 8, 'larga'),
  ...[18, 28, 38, 48, 58, 68].flatMap((y) => [puesto(42, y, 'ancha'), puesto(65, y, 'angosta', 63)]),
  puesto(42, 78, 'ancha'),

  puesto(20, 92, 'doble'),
  puesto(14, 102, 'corta', 11), puesto(36, 105, 'redonda', 29.5),
  puesto(14, 112, 'corta', 11), puesto(48, 107, 'redonda', 47.5), puesto(60, 114, 'redonda', 65.5),
  puesto(14, 122, 'corta', 11), puesto(36, 119, 'redonda', 29.5), puesto(48, 121, 'redonda', 47.5),
  puesto(14, 132, 'corta', 11), puesto(36, 132, 'redonda', 29.5), puesto(60, 143, 'redonda', 65.5), puesto(65, 125, 'redonda', 65.5),
  puesto(14, 142, 'corta', 11), puesto(48, 138, 'redonda', 47.5),
]
