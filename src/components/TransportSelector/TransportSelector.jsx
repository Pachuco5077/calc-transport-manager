import { useTranslation } from 'react-i18next';
import { useTheme } from '../../hooks/useTheme';
import { selectableTransports } from '../../utils/logisticsData';

const TransportSelector = ({ selectedTransport, onSelect }) => {
  const { t, i18n } = useTranslation();
  const { isDark } = useTheme();

  const isEnglish = i18n.language.startsWith('en');
  const selected = selectedTransport ? selectableTransports.find((item) => item.id === selectedTransport.id) : null;

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        {selectableTransports.map((option) => {
          const active = selectedTransport?.id === option.id;
          const label = isEnglish && option.nombreEn ? option.nombreEn : option.nombre;

          return (
            <button
              key={option.id}
              type="button"
              onClick={() => onSelect(option)}
              className={`rounded-2xl border p-4 text-left transition ${
                active
                  ? 'border-cyan-500 bg-cyan-500/10 shadow-lg shadow-cyan-500/20'
                  : isDark
                    ? 'border-slate-700 bg-slate-900/40 hover:border-slate-500'
                    : 'border-slate-300 bg-white/80 hover:border-slate-400'
              }`}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className={`rounded-full px-2 py-0.5 text-xs ${active ? 'bg-cyan-500/20 text-cyan-400' : isDark ? 'bg-slate-700 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
                  {t(`transport.${option.id}.type`)}
                </span>
                <span className="text-xs font-medium text-cyan-500">{option.volumen} m³</span>
              </div>
              <h4 className={`text-sm font-semibold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{label}</h4>
              <p className={`mt-1 text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {option.largo} x {option.ancho} x {option.alto} m
              </p>
              <p className={`mt-0.5 text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {t('transport.maxWeight')}: {option.peso_maximo.toLocaleString()} kg
              </p>
            </button>
          );
        })}
      </div>

      {selected ? (
        <div className={`rounded-2xl border p-4 ${isDark ? 'border-slate-700 bg-slate-900/45' : 'border-slate-300 bg-white/75'}`}>
          <h4 className={`mb-2 text-sm font-semibold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{t('sections.transportDetails')}</h4>
          <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>
            {isEnglish && selected.nombreEn ? selected.nombreEn : selected.nombre}
          </p>
          <p className={`mt-1 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            {t('transport.dimensions')}: {selected.largo} x {selected.ancho} x {selected.alto} m
          </p>
          <p className={`mt-1 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            {t('transport.volumetricCapacity')}: {selected.volumen} m³
          </p>
          <p className={`mt-1 text-xs ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            {t('transport.maxWeight')}: {selected.peso_maximo.toLocaleString()} kg
          </p>

          <div className="mt-3">
            <p className={`mb-1.5 text-xs font-medium ${isDark ? 'text-slate-300' : 'text-slate-700'}`}>{t('sections.restrictions')}</p>
            <ul className="space-y-1 text-xs">
              {selected.limitaciones.map((item) => (
                <li key={item} className={isDark ? 'text-slate-400' : 'text-slate-600'}>
                  • {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default TransportSelector;
