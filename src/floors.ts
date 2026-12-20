// Los pisos de la torre, de arriba hacia abajo. Para agregar o quitar uno, edita esta lista
// y su componente en src/components/floors/.
export const floors = [
  { id: 'piso-07', num: '07', name: 'Sala de control' },
  { id: 'piso-06', num: '06', name: 'Laboratorio de IA' },
  { id: 'piso-05', num: '05', name: 'Taller web' },
  { id: 'piso-04', num: '04', name: 'Estudio de contenido' },
  { id: 'piso-03', num: '03', name: 'Protocolo' },
  { id: 'piso-02', num: '02', name: 'Archivo' },
  { id: 'piso-01', num: '01', name: 'Bóveda' },
  { id: 'lobby', num: 'L', name: 'Lobby' },
] as const;
