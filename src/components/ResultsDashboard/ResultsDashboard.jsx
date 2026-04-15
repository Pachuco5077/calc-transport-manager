import { useTranslation } from 'react-i18next';
import { useTheme } from '../../hooks/useTheme';

const TRANSPORT_MEDIA = {
  cont20: { image: 'https://images.unsplash.com/photo-1586528116493-cf66f50e4256?auto=format&fit=crop&w=1400&q=80', captionEs: 'Contenedor 20 pies', captionEn: "20' container" },
  cont40: { image: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1400&q=80', captionEs: 'Contenedor 40 pies', captionEn: "40' container" },
  semirremolque: { image: 'https://images.unsplash.com/photo-1592838064575-70ed626d3a0e?auto=format&fit=crop&w=1400&q=80', captionEs: 'Semirremolque', captionEn: 'Semitrailer' },
  remolque12: { image: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=1400&q=80', captionEs: 'Remolque 12m', captionEn: '12m trailer' },
};

const AlertItem = ({ type, title, message }) => {
  const styles = { danger: 'border-red-500/40 bg-red-500/10 text-red-300', warning: 'border-amber-500/40 bg-amber-500/10 text-amber-300', info: 'border-blue-500/40 bg-blue-500/10 text-blue-300' };
  return <div className={`rounded-xl border p-3 ${styles[type] || styles.info}`}><p className="text-sm font-semibold">{title}</p><p className="text-xs opacity-90">{message}</p></div>;
};

const MetricCard = ({ title, value, subtitle }) => {
  const numValue = typeof value === 'number' ? value : parseFloat(value) || 0;
  return (
    <div className="rounded-xl border border-slate-200/70 bg-white/80 p-3 dark:border-slate-700 dark:bg-slate-900/55">
      <p className="text-[11px] uppercase tracking-wide text-slate-500 dark:text-slate-400">{title}</p>
      <p className="text-xl font-bold text-slate-900 dark:text-slate-100">{numValue.toLocaleString()}</p>
      {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
    </div>
  );
};

const ProgressBar = ({ label, value, max, danger }) => {
  const numValue = parseFloat(value) || 0;
  const numMax = parseFloat(max) || 1;
  const percent = numMax > 0 ? Math.min(100, (numValue / numMax) * 100) : 0;
  
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-600 dark:text-slate-300">{label}</span>
        <span className="font-semibold text-slate-700 dark:text-slate-100">{percent.toFixed(1)}%</span>
      </div>
      <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700">
        <div className={`h-2 rounded-full transition-all ${danger ? 'bg-red-500' : percent > 85 ? 'bg-amber-500' : 'bg-cyan-500'}`} style={{ width: `${percent}%` }} />
      </div>
      <p className="text-[10px] text-slate-500">{numValue.toFixed(2)} / {numMax.toFixed(2)}</p>
    </div>
  );
};

const ResultsDashboard = ({ result, transportName, transportId }) => {
  const { t, i18n } = useTranslation();
  const { isDark } = useTheme();
  
  if (!result) return null;

  const isEnglish = i18n.language.startsWith('en');
  const media = TRANSPORT_MEDIA[transportId];
  
  // Extraer valores con defaults seguros
  const resumen = result.resumen || {};
  const distribucion = result.distribucion || {};
  const volumen = result.volumen || {};
  const peso = result.peso || {};
  const validaciones = result.validaciones || {};
  const advertencias = result.advertencias || [];
  const scores = result.scores || {};

  const unidadesCargadas = Number(resumen.unidadesCargadas) || 0;
  const unidadesTotales = Number(resumen.unidadesTotales) || 0;
  const unidadesRestantes = Number(resumen.unidadesRestantes) || 0;
  const porcentajeCarga = Number(resumen.porcentajeCarga) || 0;
  
  const filas = Number(distribucion.filas) || 0;
  const columnas = Number(distribucion.columnas) || 0;
  const alturas = Number(distribucion.alturas) || 0;
  const capacidadAjustada = Number(distribucion.capacidadAjustada) || 0;
  
  const volumenTotal = Number(volumen.total) || 0;
  const volumenDisponible = Number(volumen.disponible) || 1;
  const porcentajeOcupacion = Number(volumen.porcentajeOcupacion) || 0;
  const porcentajeDesperdicio = Number(volumen.porcentajeDesperdicio) || 0;
  
  const pesoTotal = Number(peso.total) || 0;
  const pesoMaximo = Number(peso.maximo) || 1;
  const porcentajePeso = Number(peso.porcentaje) || 0;
  const densidad = Number(peso.densidad) || 0;
  
  const esFactible = result.esFactible !== false;

  // Grid visual - calcularslots
  const gridSlots = Math.min(filas * columnas, 24);
  const filledSlots = Math.min(unidadesCargadas, gridSlots);

  const warningCards = advertencias.map((w) => {
    const code = w.code || w.tipo || 'unknown';
    return {
      type: w.tipo || 'info',
      title: w.titulo || w.mensaje || code,
      message: w.mensaje || ''
    };
  });

  return (
    <section className={`overflow-hidden rounded-2xl border ${isDark ? 'border-slate-700 bg-slate-950/55' : 'border-slate-300 bg-white/75'} shadow-xl`}>
      <div className="border-b border-slate-200/70 px-4 py-3 dark:border-slate-700">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className={`text-base font-semibold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{t('results.dashboardTitle') || 'Dashboard de carga'}</h3>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${esFactible ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-300'}`}>
            {esFactible ? (t('results.feasible') || 'Factible') : (t('results.notFeasible') || 'No factible')}
          </span>
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-2">
        <div className="border-b border-slate-200/70 p-4 dark:border-slate-700 lg:border-b-0 lg:border-r">
          <div className={`mb-3 rounded-xl border p-3 ${isDark ? 'border-slate-700 bg-slate-900/55' : 'border-slate-200 bg-slate-50/80'}`}>
            <p className={`text-[11px] uppercase tracking-wide ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{t('results.selectedTransport') || 'Medio seleccionado'}</p>
            <p className={`text-sm font-semibold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{transportName}</p>
          </div>

          <p className={`mb-2 text-xs font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            {t('results.distribution') || 'Distribución'}: {filas} × {columnas} × {alturas}
          </p>
          
          <div className="grid grid-cols-6 gap-1">
            {Array.from({ length: gridSlots }).map((_, idx) => (
              <div 
                key={idx} 
                className={`aspect-square rounded-sm ${idx < filledSlots ? 'bg-cyan-500' : isDark ? 'bg-slate-700' : 'bg-slate-300'}`}
                title={idx < filledSlots ? `Unidad ${idx + 1}` : 'Libre'}
              />
            ))}
          </div>
          
          <div className="mt-2 flex items-center gap-4 text-[10px]">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-sm bg-cyan-500"></div>
              <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>{t('results.occupied') || 'Ocupado'}</span>
            </div>
            <div className="flex items-center gap-1">
              <div className={`w-3 h-3 rounded-sm ${isDark ? 'bg-slate-700' : 'bg-slate-300'}`}></div>
              <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>{t('results.free') || 'Libre'}</span>
            </div>
            <span className={isDark ? 'text-slate-500' : 'text-slate-500'}>· máx {capacidadAjustada}</span>
          </div>
        </div>

        <div className="space-y-4 p-4">
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            <MetricCard 
              title={t('results.loadedUnits') || 'Cargadas'} 
              value={unidadesCargadas} 
              subtitle={`${porcentajeCarga}%`} 
            />
            <MetricCard 
              title={t('results.remainingUnits') || 'Pendientes'} 
              value={unidadesRestantes} 
            />
            <MetricCard 
              title={t('results.capacity') || 'Capacidad'} 
              value={capacidadAjustada} 
            />
            <MetricCard 
              title={t('results.efficiency') || 'Eficiencia'} 
              value={`${scores.eficiencia || 0}%`} 
            />
          </div>

          <div className={`rounded-xl border p-3 ${isDark ? 'border-slate-700 bg-slate-900/45' : 'border-slate-300 bg-white/70'}`}>
            <p className={`mb-2 text-xs font-medium ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{t('results.distribution') || 'Distribución'}</p>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded bg-cyan-500/20 px-2 py-1 text-cyan-300">{filas} × {columnas} × {alturas}</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className={`text-xs font-medium ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{t('results.occupancy') || 'Ocupación'}</p>
            <ProgressBar 
              label={t('results.volume') || 'Volumen'} 
              value={volumenTotal} 
              max={volumenDisponible} 
              danger={!validaciones.volumen?.valido} 
            />
            <ProgressBar 
              label={t('results.weight') || 'Peso'} 
              value={pesoTotal} 
              max={pesoMaximo} 
              danger={!validaciones.peso?.valido} 
            />
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{t('results.waste') || 'Desperdicio'}: {porcentajeDesperdicio}%</span>
              <span>{t('results.density') || 'Densidad'}: {densidad} kg/m³</span>
            </div>
          </div>

          {warningCards.length ? (
            <div>
              <p className={`mb-2 text-xs font-medium ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                {t('results.alerts') || 'Alertas'} ({warningCards.length})
              </p>
              <div className="space-y-2">
                {warningCards.map((w, i) => (
                  <AlertItem key={i} type={w.type} title={w.title} message={w.message} />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
};

export default ResultsDashboard;