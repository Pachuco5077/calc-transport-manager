import { useTranslation } from 'react-i18next';
import { useTheme } from '../../hooks/useTheme';

const TRANSPORT_MEDIA = {
  cont20: {
    image: 'https://images.unsplash.com/photo-1586528116493-cf66f50e4256?auto=format&fit=crop&w=1400&q=80',
    captionEs: 'Contenedor marítimo de 20 pies en patio logístico.',
    captionEn: "20' shipping container in a logistics yard.",
  },
  cont40: {
    image: 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1400&q=80',
    captionEs: 'Contenedor marítimo de 40 pies para cargas de mayor volumen.',
    captionEn: "40' shipping container for higher-volume cargo.",
  },
  semirremolque: {
    image: 'https://images.unsplash.com/photo-1592838064575-70ed626d3a0e?auto=format&fit=crop&w=1400&q=80',
    captionEs: 'Semirremolque estándar para expediciones por carretera.',
    captionEn: 'Standard semitrailer for road freight.',
  },
  remolque12: {
    image: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=1400&q=80',
    captionEs: 'Remolque de 12 m para distribución regional.',
    captionEn: '12-meter trailer for regional distribution.',
  },
  fallback: {
    image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c831ce?auto=format&fit=crop&w=1400&q=80',
    captionEs: 'Imagen referencial del medio de transporte.',
    captionEn: 'Reference transport image.',
  },
};

const AlertItem = ({ type, title, message }) => {
  const styles = {
    danger: 'border-red-500/40 bg-red-500/10 text-red-300',
    warning: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
    info: 'border-blue-500/40 bg-blue-500/10 text-blue-300',
  };

  return (
    <div className={`rounded-xl border p-3 ${styles[type] || styles.info}`}>
      <p className="text-sm font-semibold">{title}</p>
      <p className="text-xs opacity-90">{message}</p>
    </div>
  );
};

const MetricCard = ({ title, value, subtitle }) => {
  return (
    <div className="rounded-xl border border-slate-200/70 bg-white/80 p-3 dark:border-slate-700 dark:bg-slate-900/55">
      <p className="text-[11px] uppercase tracking-wide text-slate-500 dark:text-slate-400">{title}</p>
      <p className="text-xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
      {subtitle ? <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p> : null}
    </div>
  );
};

const ProgressBar = ({ label, value, max, danger }) => {
  const percent = max > 0 ? Math.min(100, (value / max) * 100) : 0;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="text-slate-600 dark:text-slate-300">{label}</span>
        <span className="font-semibold text-slate-700 dark:text-slate-100">{percent.toFixed(1)}%</span>
      </div>
      <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-700">
        <div
          className={`h-2 rounded-full transition-all ${danger ? 'bg-red-500' : percent > 85 ? 'bg-amber-500' : 'bg-cyan-500'}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};

const ResultsDashboard = ({ result, transportName, transportId }) => {
  const { t, i18n } = useTranslation();
  const { isDark } = useTheme();

  if (!result) return null;

  const { resumen, distribucion, volumen, peso, advertencias, esFactible, validaciones, scores } = result;
  const media = TRANSPORT_MEDIA[transportId] || TRANSPORT_MEDIA.fallback;
  const caption = i18n.language.startsWith('en') ? media.captionEn : media.captionEs;

  const warningCards = advertencias.map((warning) => ({
    type: warning.tipo,
    title: t(`warnings.${warning.code}.title`),
    message: t(`warnings.${warning.code}.message`),
  }));

  const interpretation = esFactible && warningCards.length === 0 ? t('results.interpretedGood') : t('results.interpretedWarn');

  return (
    <section className={`overflow-hidden rounded-2xl border ${isDark ? 'border-slate-700 bg-slate-950/55' : 'border-slate-300 bg-white/75'} shadow-xl`}>
      <div className="border-b border-slate-200/70 px-4 py-3 dark:border-slate-700">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className={`text-base font-semibold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{t('results.dashboardTitle')}</h3>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${esFactible ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-300'}`}>
            {esFactible ? t('results.feasible') : t('results.notFeasible')}
          </span>
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-2">
        <div className="border-b border-slate-200/70 p-4 dark:border-slate-700 lg:border-b-0 lg:border-r">
          <div className={`mb-3 rounded-xl border p-3 ${isDark ? 'border-slate-700 bg-slate-900/55' : 'border-slate-200 bg-slate-50/80'}`}>
            <p className={`text-[11px] uppercase tracking-wide ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{t('results.selectedTransport')}</p>
            <p className={`text-sm font-semibold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{transportName}</p>
          </div>

          <p className={`mb-2 text-xs font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{t('results.representativeView')}</p>
          <p className={`mb-2 text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{t('results.representativeHint')}</p>
          <div className="overflow-hidden rounded-xl border border-slate-200/70 dark:border-slate-700">
            <img src={media.image} alt={caption} className="h-44 w-full object-cover" />
          </div>
          <p className={`mt-2 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{caption}</p>

          <div className={`mt-3 rounded-xl p-3 ${isDark ? 'bg-slate-900/70' : 'bg-slate-100/80'}`}>
            <p className={`text-xs ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
              {t('results.frontView')}: {distribucion.filas} x {distribucion.columnas} x {distribucion.alturas}
            </p>
            <div className="mt-2 grid grid-cols-6 gap-1">
              {Array.from({ length: Math.min(24, Math.max(1, distribucion.capacidadAjustada)) }).map((_, idx) => {
                const filled = idx < Math.min(resumen.unidadesCargadas, 24);
                return <div key={idx} className={`aspect-square rounded-sm ${filled ? 'bg-cyan-500' : isDark ? 'bg-slate-700' : 'bg-slate-300'}`} />;
              })}
            </div>
            <div className="mt-2 flex items-center gap-3 text-[11px]">
              <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>{t('results.occupied')}</span>
              <span className={isDark ? 'text-slate-400' : 'text-slate-600'}>{t('results.free')}</span>
            </div>
          </div>
        </div>

        <div className="space-y-4 p-4">
          <div className={`rounded-xl border p-3 ${isDark ? 'border-slate-700 bg-slate-900/45' : 'border-slate-300 bg-white/70'}`}>
            <p className={`mb-2 text-xs font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>{t('results.quickGuideTitle')}</p>
            <ul className={`space-y-1 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              <li>{t('results.quickGuideOne')}</li>
              <li>{t('results.quickGuideTwo')}</li>
              <li>{t('results.quickGuideThree')}</li>
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            <MetricCard title={t('results.loadedUnits')} value={resumen.unidadesCargadas} subtitle={`${resumen.porcentajeCarga}%`} />
            <MetricCard title={t('results.remainingUnits')} value={resumen.unidadesRestantes} />
            <MetricCard title={t('results.adjustedCapacity')} value={distribucion.capacidadAjustada} />
            <MetricCard title={t('results.efficiency')} value={`${scores.eficiencia}%`} />
          </div>

          <div className={`rounded-xl border p-3 ${isDark ? 'border-slate-700 bg-slate-900/45' : 'border-slate-300 bg-white/70'}`}>
            <p className={`mb-2 text-xs font-medium ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{t('results.distribution')}</p>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded bg-cyan-500/20 px-2 py-1 text-cyan-300">{distribucion.filas} {t('results.rows')}</span>
              <span className="rounded bg-cyan-500/20 px-2 py-1 text-cyan-300">{distribucion.columnas} {t('results.cols')}</span>
              <span className="rounded bg-cyan-500/20 px-2 py-1 text-cyan-300">{distribucion.alturas} {t('results.levels')}</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className={`text-xs font-medium ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{t('results.occupancy')}</p>
            <ProgressBar label={t('results.volume')} value={volumen.total} max={volumen.disponible} danger={!validaciones.volumen.valido} />
            <ProgressBar label={t('results.weight')} value={peso.total} max={peso.maximo} danger={!validaciones.peso.valido} />
            <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{t('results.waste')}: {volumen.porcentajeDesperdicio}%</span>
              <span>{t('results.density')}: {peso.densidad} kg/m³</span>
            </div>
          </div>

          <div className={`rounded-xl border p-3 ${isDark ? 'border-slate-700 bg-slate-900/45' : 'border-slate-300 bg-white/70'}`}>
            <p className={`text-xs font-semibold ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>{t('results.interpretedAs')}</p>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>{interpretation}</p>
          </div>

          {warningCards.length ? (
            <div>
              <p className={`mb-2 text-xs font-medium ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
                {t('results.alerts')} ({warningCards.length})
              </p>
              <div className="space-y-2">
                {warningCards.map((warning) => (
                  <AlertItem key={`${warning.type}-${warning.title}`} type={warning.type} title={warning.title} message={warning.message} />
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
