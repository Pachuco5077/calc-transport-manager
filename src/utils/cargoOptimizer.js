const toPercent = (value) => Number.isFinite(value) ? value.toFixed(1) : '0.0';

export const calculateLoadOptimization = (cargoData, containerData) => {
  const {
    largo,
    ancho,
    alto,
    pesoUnidad,
    numUnidades,
    apilable = true,
    fragil = false,
    peligrosa = false,
    requisitosEspeciales = '',
  } = cargoData;

  const contNombre = containerData.nombre;
  const contLargo = containerData.largo;
  const contAncho = containerData.ancho;
  const contAlto = containerData.alto;
  const pesoMaximo = containerData.peso_maximo ?? containerData.pesoMaximo ?? 0;
  const contVolumen = containerData.volumen ?? contLargo * contAncho * contAlto;

  const orientaciones = [
    [largo, ancho, alto],
    [ancho, largo, alto],
  ];

  const mejorOrientacion = orientaciones
    .map(([l, a, h]) => {
      const filas = Math.floor(contLargo / l);
      const columnas = Math.floor(contAncho / a);
      const alturas = apilable ? Math.max(1, Math.floor(contAlto / h)) : 1;
      return {
        largoUnidad: l,
        anchoUnidad: a,
        altoUnidad: h,
        filas,
        columnas,
        alturas,
        capacidad: filas * columnas * alturas,
      };
    })
    .sort((x, y) => y.capacidad - x.capacidad)[0];

  const capacidadTeorica = Math.max(0, mejorOrientacion.capacidad);
  const factorFragil = fragil ? 0.9 : 1;
  const capacidadAjustada = Math.max(0, Math.floor(capacidadTeorica * factorFragil));
  const unidadesCargadas = Math.max(0, Math.min(numUnidades, capacidadAjustada));

  const volumenUnitario = largo * ancho * alto;
  const volumenOcupado = volumenUnitario * unidadesCargadas;
  const porcentajeOcupacion = contVolumen > 0 ? (volumenOcupado / contVolumen) * 100 : 0;
  const volumenNeto = capacidadTeorica * volumenUnitario;
  const espacioDesperdiciado = Math.max(0, contVolumen - volumenNeto);
  const porcentajeDesperdicio = contVolumen > 0 ? (espacioDesperdiciado / contVolumen) * 100 : 0;

  const pesoTotal = pesoUnidad * unidadesCargadas;
  const pesoRestante = pesoMaximo - pesoTotal;
  const porcentajePeso = pesoMaximo > 0 ? (pesoTotal / pesoMaximo) * 100 : 0;
  const densidad = volumenUnitario > 0 ? pesoUnidad / volumenUnitario : 0;

  const validaciones = {
    peso: {
      valido: pesoTotal <= pesoMaximo,
      porcentaje: toPercent(porcentajePeso),
      excedido: Math.max(0, pesoTotal - pesoMaximo),
    },
    volumen: {
      valido: volumenOcupado <= contVolumen,
      porcentaje: toPercent(porcentajeOcupacion),
      excedido: Math.max(0, volumenOcupado - contVolumen),
    },
  };

  const advertencias = [];

  if (!apilable) {
    advertencias.push({ tipo: 'info', code: 'noStacking' });
  }
  if (fragil) {
    advertencias.push({ tipo: 'warning', code: 'fragile' });
  }
  if (peligrosa) {
    advertencias.push({ tipo: 'danger', code: 'dangerous' });
  }
  if (!validaciones.peso.valido) {
    advertencias.push({ tipo: 'danger', code: 'overweight' });
  } else if (porcentajePeso > 85) {
    advertencias.push({ tipo: 'warning', code: 'highWeight' });
  }
  if (porcentajeOcupacion < 45 && numUnidades > unidadesCargadas) {
    advertencias.push({ tipo: 'info', code: 'unusedSpace' });
  }
  if (requisitosEspeciales.toLowerCase().includes('orient')) {
    advertencias.push({ tipo: 'warning', code: 'orientation' });
  }

  const scoreVolumen = Math.max(0, Math.min(100, Math.round(porcentajeOcupacion)));
  const scorePeso = Math.max(0, Math.min(100, Math.round(100 - Math.max(0, porcentajePeso - 100))));
  const scoreEficiencia = Math.max(0, Math.min(100, Math.round((scoreVolumen * 0.65) + (scorePeso * 0.35))));

  return {
    contenedor: contNombre,
    esFactible: validaciones.peso.valido && validaciones.volumen.valido,
    resumen: {
      unidadesCargadas,
      unidadesTotales: numUnidades,
      unidadesRestantes: Math.max(0, numUnidades - unidadesCargadas),
      porcentajeCarga: toPercent(numUnidades > 0 ? (unidadesCargadas / numUnidades) * 100 : 0),
    },
    distribucion: {
      filas: mejorOrientacion.filas,
      columnas: mejorOrientacion.columnas,
      alturas: mejorOrientacion.alturas,
      capacidadTeorica,
      capacidadAjustada,
      unidadesFinales: unidadesCargadas,
    },
    volumen: {
      unitario: volumenUnitario,
      total: volumenOcupado,
      disponible: contVolumen,
      desperdiciado: espacioDesperdiciado,
      porcentajeDesperdicio: toPercent(porcentajeDesperdicio),
      porcentajeOcupacion: toPercent(porcentajeOcupacion),
    },
    peso: {
      unitario: pesoUnidad,
      total: pesoTotal,
      maximo: pesoMaximo,
      restante: pesoRestante,
      porcentaje: toPercent(porcentajePeso),
      densidad: toPercent(densidad),
    },
    validaciones,
    advertencias,
    scores: {
      volumen: scoreVolumen,
      peso: scorePeso,
      eficiencia: scoreEficiencia,
    },
  };
};

export const findBestContainer = (cargoData, containers) => {
  return containers
    .map((container) => {
      const result = calculateLoadOptimization(cargoData, container);
      return {
        ...result,
        container,
        scoreGlobal: result.scores.eficiencia,
      };
    })
    .sort((a, b) => b.scoreGlobal - a.scoreGlobal);
};

export const compareContainers = (cargoData, containers) => findBestContainer(cargoData, containers);
