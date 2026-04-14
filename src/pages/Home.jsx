import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../hooks/useTheme';
import { logisticsData } from '../utils/logisticsData';

const Home = () => {
  const { t } = useTranslation();
  const { isDark } = useTheme();
  const [selectedType, setSelectedType] = useState('');
  const [weight, setWeight] = useState('');
  const [dimensions, setDimensions] = useState({ largo: '', ancho: '', alto: '' });
  const [result, setResult] = useState(null);

  const calculateFit = () => {
    if (!selectedType || !weight) return;
    
    const container = logisticsData.find(item => item.nombre === selectedType);
    if (!container) return;

    const volInput = (parseFloat(dimensions.largo) || 0) * (parseFloat(dimensions.ancho) || 0) * (parseFloat(dimensions.alto) || 0);
    const weightNum = parseFloat(weight);
    
    const weightFits = weightNum <= container.peso_maximo;
    const volFits = volInput <= container.volumen;

    const suggestions = [];
    if (!weightFits) suggestions.push('Peso excesivo - considera dividir la carga');
    if (!volFits) suggestions.push('Volumen excesivo - considera usar contenedor más grande');

    setResult({
      container,
      weightFits,
      volFits,
      volUsed: volInput,
      weightUsed: weightNum,
      suggestions
    });
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="text-center mb-10">
          <h2 className={`text-4xl font-bold mb-3 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Optimizador de Carga Logística
          </h2>
          <p className={`text-lg ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>
            Calcula la compatibilidad de tu carga con diferentes contenedores
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className={`rounded-2xl p-6 hover-lift transition-all duration-300 ${
            isDark ? 'glass-card-dark card-shadow' : 'glass-card-light card-shadow-light'
          }`}>
            <h3 className={`text-xl font-semibold mb-6 flex items-center ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}>
              <img src="https://cdn-icons-png.flaticon.com/512/2921/2921222.png" alt="Form" className="w-6 h-6 mr-2" />
              Configuración de Carga
            </h3>
            
            <div className="space-y-5">
              <div>
                <label className={`block text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>Tipo de Contenedor</label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className={`w-full rounded-xl px-4 py-3 transition-colors ${
                    isDark ? 'input-glass' : 'input-light'
                  }`}
                >
                  <option value="" className={isDark ? 'text-gray-500' : 'text-slate-500'}>Seleccionar contenedor...</option>
                  {logisticsData.map((item) => (
                    <option key={item.nombre} value={item.nombre} className={isDark ? 'text-white bg-gray-900' : 'text-slate-900 bg-white'}>
                      {item.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={`block text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>Peso (kg)</label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="Ingrese peso en kg"
                  className={`w-full rounded-xl px-4 py-3 transition-colors ${
                    isDark ? 'input-glass' : 'input-light'
                  }`}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className={`block text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>Largo (m)</label>
                  <input
                    type="number"
                    value={dimensions.largo}
                    onChange={(e) => setDimensions({...dimensions, largo: e.target.value})}
                    placeholder="0"
                    className={`w-full rounded-xl px-4 py-3 transition-colors ${
                      isDark ? 'input-glass' : 'input-light'
                    }`}
                  />
                </div>
                <div>
                  <label className={`block text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>Ancho (m)</label>
                  <input
                    type="number"
                    value={dimensions.ancho}
                    onChange={(e) => setDimensions({...dimensions, ancho: e.target.value})}
                    placeholder="0"
                    className={`w-full rounded-xl px-4 py-3 transition-colors ${
                      isDark ? 'input-glass' : 'input-light'
                    }`}
                  />
                </div>
                <div>
                  <label className={`block text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>Alto (m)</label>
                  <input
                    type="number"
                    value={dimensions.alto}
                    onChange={(e) => setDimensions({...dimensions, alto: e.target.value})}
                    placeholder="0"
                    className={`w-full rounded-xl px-4 py-3 transition-colors ${
                      isDark ? 'input-glass' : 'input-light'
                    }`}
                  />
                </div>
              </div>

              <button
                onClick={calculateFit}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold py-4 rounded-xl transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-cyan-500/25"
              >
                Calcular Compatibilidad
              </button>
            </div>
          </div>

          <div className={`rounded-2xl p-6 hover-lift transition-all duration-300 ${
            isDark ? 'glass-card-dark card-shadow' : 'glass-card-light card-shadow-light'
          }`}>
            <h3 className={`text-xl font-semibold mb-6 flex items-center ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}>
              <img src="https://cdn-icons-png.flaticon.com/512/2921/2921226.png" alt="Results" className="w-6 h-6 mr-2" />
              Especificaciones del Contenedor
            </h3>

            <div className="space-y-4">
              {logisticsData.map((item, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-xl border transition-all duration-300 cursor-pointer hover:scale-[1.01] ${
                    selectedType === item.nombre
                      ? 'bg-cyan-500/20 border-cyan-500/50'
                      : isDark 
                        ? 'bg-white/5 border-white/10 hover:border-white/30'
                        : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                  }`}
                  onClick={() => setSelectedType(item.nombre)}
                >
                  <div className="flex justify-between items-start mb-3">
                    <h4 className={`font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>{item.nombre}</h4>
                    <span className="text-xs bg-cyan-500/20 text-cyan-600 px-2 py-1 rounded-full">
                      {item.volumen} m³
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div className="text-center">
                      <p className={isDark ? 'text-gray-500 text-xs' : 'text-slate-500 text-xs'}>Largo</p>
                      <p className={isDark ? 'text-gray-300' : 'text-slate-700'}>{item.largo}m</p>
                    </div>
                    <div className="text-center">
                      <p className={isDark ? 'text-gray-500 text-xs' : 'text-slate-500 text-xs'}>Ancho</p>
                      <p className={isDark ? 'text-gray-300' : 'text-slate-700'}>{item.ancho}m</p>
                    </div>
                    <div className="text-center">
                      <p className={isDark ? 'text-gray-500 text-xs' : 'text-slate-500 text-xs'}>Alto</p>
                      <p className={isDark ? 'text-gray-300' : 'text-slate-700'}>{item.alto}m</p>
                    </div>
                  </div>
                  <div className={`mt-3 pt-3 border-t flex justify-between items-center ${
                    isDark ? 'border-white/10' : 'border-slate-200'
                  }`}>
                    <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>Peso máximo:</span>
                    <span className="text-sm font-semibold text-cyan-600">
                      {item.peso_maximo.toLocaleString()} kg
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {result && (
          <div className={`mt-8 rounded-2xl p-6 transition-all duration-300 ${
            isDark ? 'glass-card-dark card-shadow' : 'glass-card-light card-shadow-light'
          }`}>
            <h3 className={`text-xl font-semibold mb-4 flex items-center ${
              isDark ? 'text-white' : 'text-slate-900'
            }`}>
              <img src="https://cdn-icons-png.flaticon.com/512/2921/2921231.png" alt="Analysis" className="w-6 h-6 mr-2" />
              Resultado del Análisis
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className={`p-4 rounded-xl text-center border ${result.weightFits ? 'bg-green-100 border-green-300' : 'bg-red-100 border-red-300'}`}>
                <img src={result.weightFits ? "https://cdn-icons-png.flaticon.com/512/7518/7518748.png" : "https://cdn-icons-png.flaticon.com/512/7518/7518764.png"} alt="Weight" className="w-8 h-8 mx-auto mb-2" />
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>Peso</p>
                <p className={`text-lg font-bold ${result.weightFits ? 'text-green-600' : 'text-red-600'}`}>
                  {result.weightFits ? 'Compatible' : 'Excedido'}
                </p>
                <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>{result.weightUsed} / {result.container.peso_maximo} kg</p>
              </div>
              <div className={`p-4 rounded-xl text-center border ${result.volFits ? 'bg-green-100 border-green-300' : 'bg-red-100 border-red-300'}`}>
                <img src={result.volFits ? "https://cdn-icons-png.flaticon.com/512/7518/7518748.png" : "https://cdn-icons-png.flaticon.com/512/7518/7518764.png"} alt="Volume" className="w-8 h-8 mx-auto mb-2" />
                <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>Volumen</p>
                <p className={`text-lg font-bold ${result.volFits ? 'text-green-600' : 'text-red-600'}`}>
                  {result.volFits ? 'Compatible' : 'Excedido'}
                </p>
                <p className={`text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-slate-500'}`}>{result.volUsed.toFixed(2)} / {result.container.volumen} m³</p>
              </div>
              <div className={`col-span-2 p-4 rounded-xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-200'}`}>
                <p className={`text-sm mb-2 ${isDark ? 'text-gray-300' : 'text-slate-700'}`}>Limitaciones del contenedor:</p>
                <ul className={`text-sm space-y-1 ${isDark ? 'text-gray-400' : 'text-slate-600'}`}>
                  {result.container.limitaciones.map((lim, i) => (
                    <li key={i} className="flex items-center">
                      <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full mr-2"></span>
                      {lim}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;