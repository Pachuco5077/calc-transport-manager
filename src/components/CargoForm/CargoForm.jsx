import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../../hooks/useTheme';
import { calculateLoadOptimization } from '../../utils/cargoOptimizer';
import { logisticsData } from '../../utils/logisticsData';
import InputField from './InputField';
import SelectField from './SelectField';
import ToggleField from './ToggleField';
import TransportSelector from '../TransportSelector';
import ResultsDashboard from '../ResultsDashboard';
import CsvAnalytics from '../CsvAnalytics/CsvAnalytics';

const CargoForm = () => {
  const { t, i18n } = useTranslation();
  const { isDark } = useTheme();

  const [selectedTransport, setSelectedTransport] = useState(null);
  const [result, setResult] = useState(null);
  const [errors, setErrors] = useState({});
  const [activeModule, setActiveModule] = useState('optimizer');

  const [formData, setFormData] = useState({
    largo: '',
    ancho: '',
    alto: '',
    pesoUnidad: '',
    numUnidades: '',
    tipoCarga: '',
    codigoPalet: '',
    apilable: true,
    fragil: false,
    peligrosa: false,
    requisitosEspeciales: '',
  });

  const isEnglish = i18n.language.startsWith('en');

  const validateForm = () => {
    const nextErrors = {};

    if (!formData.largo || parseFloat(formData.largo) <= 0) nextErrors.largo = t('validation.lengthPositive');
    if (!formData.ancho || parseFloat(formData.ancho) <= 0) nextErrors.ancho = t('validation.widthPositive');
    if (!formData.alto || parseFloat(formData.alto) <= 0) nextErrors.alto = t('validation.heightPositive');
    if (!formData.pesoUnidad || parseFloat(formData.pesoUnidad) <= 0) nextErrors.pesoUnidad = t('validation.weightPositive');
    if (!formData.numUnidades || parseInt(formData.numUnidades, 10) <= 0) nextErrors.numUnidades = t('validation.unitsPositive');
    if (!formData.tipoCarga) nextErrors.tipoCarga = t('validation.cargoTypeRequired');
    if (formData.tipoCarga === 'paletizada' && !formData.codigoPalet.trim()) nextErrors.codigoPalet = t('validation.palletCodeRequired');
    if (formData.peligrosa && !formData.requisitosEspeciales.trim()) nextErrors.requisitosEspeciales = t('validation.dangerousRequirementsRequired');
    if (!selectedTransport) nextErrors.container = t('validation.transportRequired');

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setFormData((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const calculateFit = () => {
    if (!validateForm()) return;

    const optimization = calculateLoadOptimization(
      {
        largo: parseFloat(formData.largo),
        ancho: parseFloat(formData.ancho),
        alto: parseFloat(formData.alto),
        pesoUnidad: parseFloat(formData.pesoUnidad),
        numUnidades: parseInt(formData.numUnidades, 10),
        apilable: formData.apilable,
        fragil: formData.fragil,
        peligrosa: formData.peligrosa,
        requisitosEspeciales: formData.requisitosEspeciales,
      },
      selectedTransport,
    );

    setResult({
      ...optimization,
      transportId: selectedTransport.id,
      transportName: isEnglish && selectedTransport.nombreEn ? selectedTransport.nombreEn : selectedTransport.nombre,
    });
  };

  const resetForm = () => {
    setFormData({
      largo: '',
      ancho: '',
      alto: '',
      pesoUnidad: '',
      numUnidades: '',
      tipoCarga: '',
      codigoPalet: '',
      apilable: true,
      fragil: false,
      peligrosa: false,
      requisitosEspeciales: '',
    });
    setSelectedTransport(null);
    setResult(null);
    setErrors({});
  };

  const handleTransportSelect = (transport) => {
    setSelectedTransport(transport);
    if (errors.container) {
      setErrors((prev) => ({ ...prev, container: null }));
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <section className={`mb-7 rounded-3xl border px-5 py-6 sm:px-7 ${isDark ? 'border-slate-700/90 bg-slate-950/60' : 'border-slate-300 bg-white/80'}`}>
        <h2 className={`text-3xl font-bold tracking-tight sm:text-4xl ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{t('app.title')}</h2>
        <p className={`mt-2 max-w-3xl text-sm sm:text-base ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{t('app.subtitle')}</p>

        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveModule('optimizer')}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
              activeModule === 'optimizer'
                ? 'border-cyan-500 bg-cyan-500/20 text-cyan-300'
                : isDark
                  ? 'border-slate-600 text-slate-200 hover:bg-slate-800'
                  : 'border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Optimizacion de Carga
          </button>
          <button
            type="button"
            onClick={() => setActiveModule('csv')}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
              activeModule === 'csv'
                ? 'border-cyan-500 bg-cyan-500/20 text-cyan-300'
                : isDark
                  ? 'border-slate-600 text-slate-200 hover:bg-slate-800'
                  : 'border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Análisis CSV
          </button>
          <button
            type="button"
            onClick={() => setActiveModule('reference')}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${
              activeModule === 'reference'
                ? 'border-cyan-500 bg-cyan-500/20 text-cyan-300'
                : isDark
                  ? 'border-slate-600 text-slate-200 hover:bg-slate-800'
                  : 'border-slate-300 text-slate-700 hover:bg-slate-100'
            }`}
          >
            Referencias Logisticas
          </button>
        </div>
      </section>

      {activeModule === 'optimizer' ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <section className={`rounded-2xl border p-5 shadow-xl ${isDark ? 'border-slate-700 bg-slate-950/55' : 'border-slate-300 bg-white/80'}`}>
            <h3 className={`mb-4 text-lg font-semibold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{t('sections.cargoData')}</h3>

            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <InputField label={t('form.length')} name="largo" type="number" value={formData.largo} onChange={handleChange} error={errors.largo} placeholder="0" step="0.01" min="0" />
                <InputField label={t('form.width')} name="ancho" type="number" value={formData.ancho} onChange={handleChange} error={errors.ancho} placeholder="0" step="0.01" min="0" />
                <InputField label={t('form.height')} name="alto" type="number" value={formData.alto} onChange={handleChange} error={errors.alto} placeholder="0" step="0.01" min="0" />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <InputField label={t('form.unitWeight')} name="pesoUnidad" type="number" value={formData.pesoUnidad} onChange={handleChange} error={errors.pesoUnidad} placeholder="0" step="0.1" min="0" />
                <InputField label={t('form.units')} name="numUnidades" type="number" value={formData.numUnidades} onChange={handleChange} error={errors.numUnidades} placeholder="0" min="1" />
              </div>

              <SelectField
                label={t('form.cargoType')}
                name="tipoCarga"
                value={formData.tipoCarga}
                onChange={handleChange}
                error={errors.tipoCarga}
                placeholder={t('form.selectPlaceholder')}
                options={[
                  { value: 'paletizada', label: t('form.palletized') },
                  { value: 'no_paletizada', label: t('form.nonPalletized') },
                ]}
              />

              {formData.tipoCarga === 'paletizada' ? (
                <InputField
                  label={t('form.palletCode')}
                  name="codigoPalet"
                  value={formData.codigoPalet}
                  onChange={handleChange}
                  error={errors.codigoPalet}
                  placeholder={t('form.palletCodePlaceholder')}
                />
              ) : null}

              <div className="space-y-2">
                <ToggleField label={t('form.stackable')} name="apilable" value={formData.apilable} onChange={handleChange} description={t('form.stackableDesc')} />
                <ToggleField label={t('form.fragile')} name="fragil" value={formData.fragil} onChange={handleChange} description={t('form.fragileDesc')} />
                <ToggleField label={t('form.dangerous')} name="peligrosa" value={formData.peligrosa} onChange={handleChange} description={t('form.dangerousDesc')} />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="requisitosEspeciales" className={`block text-sm font-medium ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                  {t('form.specialRequirements')}
                </label>
                <textarea
                  id="requisitosEspeciales"
                  name="requisitosEspeciales"
                  value={formData.requisitosEspeciales}
                  onChange={handleChange}
                  rows={3}
                  placeholder={t('form.specialRequirementsPlaceholder')}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-2 ${
                    isDark
                      ? 'border-slate-600/80 bg-slate-900/60 text-slate-100 placeholder:text-slate-400 focus:ring-cyan-500/50'
                      : 'border-slate-300 bg-white/90 text-slate-800 placeholder:text-slate-400 focus:ring-cyan-500/40'
                  } ${errors.requisitosEspeciales ? 'border-red-500 focus:ring-red-400/40' : ''}`}
                />
                {errors.requisitosEspeciales ? <p className="text-xs text-red-500">{errors.requisitosEspeciales}</p> : null}
              </div>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={calculateFit}
                  className="flex-1 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/30 transition hover:-translate-y-0.5"
                >
                  {t('form.calculate')}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${isDark ? 'border-slate-600 text-slate-200 hover:bg-slate-800/70' : 'border-slate-300 text-slate-700 hover:bg-slate-100'}`}
                >
                  {t('form.clear')}
                </button>
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <div className={`rounded-2xl border p-5 shadow-xl ${isDark ? 'border-slate-700 bg-slate-950/55' : 'border-slate-300 bg-white/80'}`}>
              <h3 className={`mb-4 text-lg font-semibold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{t('sections.transportSelection')}</h3>
              <TransportSelector selectedTransport={selectedTransport} onSelect={handleTransportSelect} />
              {errors.container ? <p className="mt-2 text-sm text-red-500">{errors.container}</p> : null}
            </div>

            {result ? <ResultsDashboard result={result} transportName={result.transportName} transportId={result.transportId} /> : null}
          </section>
        </div>
      ) : null}

      {activeModule === 'reference' ? (
        <section className={`rounded-2xl border p-5 shadow-xl ${isDark ? 'border-slate-700 bg-slate-950/50' : 'border-slate-300 bg-white/75'}`}>
          <h3 className={`mb-4 text-lg font-semibold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>{t('sections.logisticsReference')}</h3>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className={isDark ? 'text-slate-300' : 'text-slate-700'}>
                  <th className="px-3 py-2">{t('sections.item')}</th>
                  <th className="px-3 py-2">{t('transport.dimensions')}</th>
                  <th className="px-3 py-2">{t('transport.maxWeight')}</th>
                  <th className="px-3 py-2">{t('sections.restrictions')}</th>
                </tr>
              </thead>
              <tbody>
                {logisticsData.map((item) => (
                  <tr key={item.id} className={`border-t ${isDark ? 'border-slate-700 text-slate-300' : 'border-slate-200 text-slate-700'}`}>
                    <td className="px-3 py-2 font-medium">{isEnglish && item.nombreEn ? item.nombreEn : item.nombre}</td>
                    <td className="px-3 py-2">{item.largo} x {item.ancho} x {item.alto} m</td>
                    <td className="px-3 py-2">{item.peso_maximo.toLocaleString()} kg</td>
                    <td className="px-3 py-2 text-xs">{item.limitaciones[0]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {activeModule === 'csv' ? <CsvAnalytics /> : null}
    </div>
  );
};

export default CargoForm;
