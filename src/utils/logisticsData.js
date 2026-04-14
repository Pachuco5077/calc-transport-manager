export const logisticsData = [
  {
    id: 'cont20',
    nombre: 'Contenedor 20 pies',
    nombreEn: "20' container",
    tipo: 'container',
    largo: 5.9,
    ancho: 2.35,
    alto: 2.39,
    volumen: 33.2,
    peso_maximo: 28200,
    seleccionable: true,
    limitaciones: [
      'Carga útil habitual aproximada: hasta 21.770 kg según tara y naviera.',
      'Puerta interior aproximada: 2,28 m ancho x 2,26 m alto.',
      'Requiere distribución uniforme para evitar sobrecarga por ejes.',
      'Limitación de altura útil interior cercana a 2,39 m.',
      'Verificar peso bruto máximo del equipo antes de estibar.'
    ],
  },
  {
    id: 'cont40',
    nombre: 'Contenedor 40 pies',
    nombreEn: "40' container",
    tipo: 'container',
    largo: 12.03,
    ancho: 2.35,
    alto: 2.39,
    volumen: 67.7,
    peso_maximo: 26680,
    seleccionable: true,
    limitaciones: [
      'Carga útil típica aproximada: 26.460 kg, según equipo concreto.',
      'Mayor longitud; exige control de reparto de peso longitudinal.',
      'Puertas con dimensiones similares a 20 pies.',
      'Riesgo de espacio muerto con bultos pequeños si no se planifica.',
      'Comprobar restricciones de terminal para masas máximas.'
    ],
  },
  {
    id: 'semirremolque',
    nombre: 'Semirremolque estándar',
    nombreEn: 'Standard semitrailer',
    tipo: 'road',
    largo: 13.6,
    ancho: 2.45,
    alto: 2.7,
    volumen: 89.8,
    peso_maximo: 24000,
    seleccionable: true,
    limitaciones: [
      'MMA del conjunto sujeta a normativa de tráfico y configuración de ejes.',
      'Altura exterior total del vehículo limitada por normativa vial local.',
      'La estiba debe asegurar estabilidad lateral y longitudinal.',
      'Puede requerir amarres adicionales en mercancía frágil o peligrosa.',
      'Condicionado por acceso a muelles y radios de giro.'
    ],
  },
  {
    id: 'remolque12',
    nombre: 'Remolque de 12 metros',
    nombreEn: '12-meter trailer',
    tipo: 'road',
    largo: 12,
    ancho: 2.5,
    alto: 2.5,
    volumen: 75,
    peso_maximo: 20000,
    seleccionable: true,
    limitaciones: [
      'Peso máximo condicionado por tara y normativa de circulación.',
      'La carga debe ir centrada para mantener estabilidad en maniobra.',
      'Puede presentar limitaciones de acceso en áreas urbanas estrechas.',
      'La geometría interior penaliza cargas de gran altura.',
      'Controlar la fijación para evitar desplazamientos en frenadas.'
    ],
  },
  {
    id: 'europalet',
    nombre: 'Europalet (EUR-1)',
    nombreEn: 'Euro pallet (EUR-1)',
    tipo: 'pallet',
    largo: 1.2,
    ancho: 0.8,
    alto: 0.144,
    volumen: 0.138,
    peso_maximo: 1500,
    seleccionable: false,
    limitaciones: [
      'Dimensión normalizada 1.200 x 800 mm para red europea.',
      'Carga habitual recomendada 1.000 a 1.500 kg según estado.',
      'Altura total de paletizado condicionada por estabilidad y mercancía.',
      'Revisar integridad de tacos y tablas antes de uso.',
      'No apto para mercancía húmeda sin protección adecuada.'
    ],
  },
];

export const selectableTransports = logisticsData.filter((item) => item.seleccionable);
