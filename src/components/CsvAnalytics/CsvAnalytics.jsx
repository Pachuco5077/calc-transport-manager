import { useMemo, useState } from 'react';
import { useTheme } from '../../hooks/useTheme';

const REQUIRED_COLUMNS = ['Id', 'Cargador', 'Origen', 'DescripcionMercancia', 'Destinatario', 'Destino', 'Dimension', 'Referencia'];
const ALL_DESTINATIONS = ['Barcelona', 'Madrid', 'Bilbao', 'Valencia'];
const DESCRIPTION_OPTIONS = ['Peligrosa', 'Especial', 'Perecedera', 'Normal'];

const parseCsvLine = (line) => {
  const values = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (char === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
      continue;
    }
    current += char;
  }
  values.push(current.trim());
  return values;
};

const normalize = (value) => (value || '').toString().trim().toLowerCase();
const toTitleCase = (value) => {
  const clean = normalize(value);
  if (!clean) return '';
  return clean.charAt(0).toUpperCase() + clean.slice(1);
};

const createEmptyManualRow = () => ({
  Cargador: '',
  Origen: '',
  DescripcionMercancia: 'Normal',
  Destinatario: '',
  Destino: '',
  Dimension: '',
  Referencia: '',
});

const CsvAnalytics = () => {
  const { isDark } = useTheme();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [fileName, setFileName] = useState('');
  const [search, setSearch] = useState('');
  const [destinationFilter, setDestinationFilter] = useState('todos');
  const [originFilter, setOriginFilter] = useState('todos');
  const [manualRow, setManualRow] = useState(createEmptyManualRow());
  const [manualError, setManualError] = useState('');

  const resetToNewCsv = () => {
    setRows([]);
    setFileName('Nuevo CSV (sin archivo base)');
    setError('');
    setSearch('');
    setDestinationFilter('todos');
    setOriginFilter('todos');
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setError('');
    setFileName(file.name);

    try {
      const text = await file.text();
      const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
      if (!lines.length) {
        setRows([]);
        setError('El archivo CSV esta vacio.');
        return;
      }

      const rawHeaders = parseCsvLine(lines[0]);
      const headers = rawHeaders.map((header) => {
        if (header === 'Regerencia') return 'Referencia';
        if (header === 'CargadorOrigen') return 'Origen';
        return header;
      });

      const missingColumns = REQUIRED_COLUMNS.filter((column) => !headers.includes(column));
      if (missingColumns.length > 0) {
        setRows([]);
        setError(`Faltan columnas obligatorias: ${missingColumns.join(', ')}`);
        return;
      }

      const dataRows = lines.slice(1).map((line) => {
        const values = parseCsvLine(line);
        const row = headers.reduce((acc, header, index) => {
          acc[header] = values[index] ?? '';
          return acc;
        }, {});

        return {
          ...row,
          Origen: toTitleCase(row.Origen),
          Destino: toTitleCase(row.Destino),
        };
      });

      setRows(dataRows);
      setDestinationFilter('todos');
      setOriginFilter('todos');
    } catch (uploadError) {
      setRows([]);
      setError(`No se pudo leer el archivo: ${uploadError.message}`);
    }
  };

  const destinationsInCsv = useMemo(() => new Set(rows.map((row) => normalize(row.Destino)).filter(Boolean)), [rows]);
  const origins = useMemo(() => Array.from(new Set(rows.map((row) => row.Origen).filter(Boolean))).sort((a, b) => a.localeCompare(b)), [rows]);

  const filteredRows = useMemo(() => {
    const searchText = normalize(search);
    return rows.filter((row) => {
      const destinationMatch = destinationFilter === 'todos' || normalize(row.Destino) === destinationFilter;
      const originMatch = originFilter === 'todos' || normalize(row.Origen) === originFilter;
      if (!destinationMatch || !originMatch) return false;
      if (!searchText) return true;
      return REQUIRED_COLUMNS.some((column) => normalize(row[column]).includes(searchText));
    });
  }, [rows, search, destinationFilter, originFilter]);

  const reports = useMemo(() => {
    const total = filteredRows.length;
    const destinationCounts = filteredRows.reduce((acc, row) => {
      const key = row.Destino || 'Sin destino';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    const cargoCounts = filteredRows.reduce((acc, row) => {
      const key = row.DescripcionMercancia || 'Sin descripcion';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    const recipientCounts = filteredRows.reduce((acc, row) => {
      const key = row.Destinatario || 'Sin destinatario';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    const topCargo = Object.entries(cargoCounts).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const topRecipients = Object.entries(recipientCounts).sort((a, b) => b[1] - a[1]).slice(0, 3);
    const destinationRanking = Object.entries(destinationCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

    const barcelonaCount = destinationCounts.Barcelona || 0;
    const madridCount = destinationCounts.Madrid || 0;
    const bilbaoCount = destinationCounts.Bilbao || 0;
    const valenciaCount = destinationCounts.Valencia || 0;

    const specialOrDangerous = filteredRows.filter((row) => {
      const value = normalize(row.DescripcionMercancia);
      return value === 'especial' || value === 'peligrosa';
    }).length;

    const perecederaCount = filteredRows.filter((row) => normalize(row.DescripcionMercancia) === 'perecedera').length;
    const madridBarcelonaShare = total > 0 ? (((barcelonaCount + madridCount) / total) * 100).toFixed(1) : '0.0';

    return { total, barcelonaCount, madridCount, bilbaoCount, valenciaCount, specialOrDangerous, perecederaCount, madridBarcelonaShare, topCargo, topRecipients, destinationRanking };
  }, [filteredRows]);

  const handleManualChange = (event) => {
    const { name, value } = event.target;
    setManualRow((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddManualRow = () => {
    setManualError('');

    const manualRequiredColumns = REQUIRED_COLUMNS.filter((column) => column !== 'Id');
    const requiredValues = manualRequiredColumns.filter((column) => !manualRow[column]?.toString().trim());
    if (requiredValues.length > 0) {
      setManualError(`Completa todos los campos para agregar: ${requiredValues.join(', ')}`);
      return;
    }

    if (!ALL_DESTINATIONS.map(normalize).includes(normalize(manualRow.Destino))) {
      setManualError('Destino invalido. Usa: Barcelona, Madrid, Bilbao o Valencia.');
      return;
    }

    if (!ALL_DESTINATIONS.map(normalize).includes(normalize(manualRow.Origen))) {
      setManualError('Origen invalido. Usa: Barcelona, Madrid, Bilbao o Valencia.');
      return;
    }

    if (!DESCRIPTION_OPTIONS.map(normalize).includes(normalize(manualRow.DescripcionMercancia))) {
      setManualError('DescripcionMercancia invalida.');
      return;
    }

    const nextRow = {
      Id: String(rows.reduce((maxId, row) => {
        const current = Number.parseInt(row.Id, 10);
        return Number.isNaN(current) ? maxId : Math.max(maxId, current);
      }, 0) + 1),
      ...manualRow,
      Origen: toTitleCase(manualRow.Origen),
      Destino: toTitleCase(manualRow.Destino),
    };

    setRows((prev) => [...prev, nextRow]);
    setManualRow(createEmptyManualRow());
  };

  const escapeCsv = (value) => {
    const safe = (value ?? '').toString();
    if (safe.includes('"') || safe.includes(',') || safe.includes('\n')) return `"${safe.replace(/"/g, '""')}"`;
    return safe;
  };

  const handleDownloadUpdatedCsv = () => {
    const header = REQUIRED_COLUMNS.join(',');
    const body = rows.map((row) => REQUIRED_COLUMNS.map((column) => escapeCsv(row[column])).join(',')).join('\n');
    const csvContent = `${header}\n${body}`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.setAttribute('download', `cargas_actualizado_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section className={`mt-8 rounded-2xl border p-5 shadow-xl ${isDark ? 'border-slate-700 bg-slate-950/50' : 'border-slate-300 bg-white/75'}`}>
      <div className="mb-4">
        <h3 className={`text-lg font-semibold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>Análisis de Cargas por CSV</h3>
        <p className={`text-sm ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
          Columnas esperadas: Id, Cargador, Origen, DescripcionMercancia, Destinatario, Destino, Dimension, Referencia.
        </p>
      </div>

      <div className={`mb-5 rounded-xl border p-4 ${isDark ? 'border-slate-700 bg-slate-900/40' : 'border-slate-200 bg-slate-50'}`}>
        <p className={`mb-3 text-sm font-semibold ${isDark ? 'text-slate-100' : 'text-slate-900'}`}>Agregar registro manual</p>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          <input name="Cargador" value={manualRow.Cargador} onChange={handleManualChange} placeholder="Cargador (persona)" className={`rounded-xl border px-3 py-2 text-sm ${isDark ? 'border-slate-600 bg-slate-900/60 text-slate-100' : 'border-slate-300 bg-white text-slate-800'}`} />
          <select name="Origen" value={manualRow.Origen} onChange={handleManualChange} className={`rounded-xl border px-3 py-2 text-sm ${isDark ? 'border-slate-600 bg-slate-900/60 text-slate-100' : 'border-slate-300 bg-white text-slate-800'}`}>
            <option value="">Origen</option>
            {ALL_DESTINATIONS.map((city) => <option key={city} value={city}>{city}</option>)}
          </select>
          <select name="DescripcionMercancia" value={manualRow.DescripcionMercancia} onChange={handleManualChange} className={`rounded-xl border px-3 py-2 text-sm ${isDark ? 'border-slate-600 bg-slate-900/60 text-slate-100' : 'border-slate-300 bg-white text-slate-800'}`}>
            {DESCRIPTION_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
          <input name="Destinatario" value={manualRow.Destinatario} onChange={handleManualChange} placeholder="Destinatario" className={`rounded-xl border px-3 py-2 text-sm ${isDark ? 'border-slate-600 bg-slate-900/60 text-slate-100' : 'border-slate-300 bg-white text-slate-800'}`} />
          <select name="Destino" value={manualRow.Destino} onChange={handleManualChange} className={`rounded-xl border px-3 py-2 text-sm ${isDark ? 'border-slate-600 bg-slate-900/60 text-slate-100' : 'border-slate-300 bg-white text-slate-800'}`}>
            <option value="">Destino</option>
            {ALL_DESTINATIONS.map((city) => <option key={city} value={city}>{city}</option>)}
          </select>
          <input name="Dimension" value={manualRow.Dimension} onChange={handleManualChange} placeholder="Dimension (ej: 1.20x0.80x1.40 m)" className={`rounded-xl border px-3 py-2 text-sm ${isDark ? 'border-slate-600 bg-slate-900/60 text-slate-100' : 'border-slate-300 bg-white text-slate-800'}`} />
          <input name="Referencia" value={manualRow.Referencia} onChange={handleManualChange} placeholder="Referencia" className={`rounded-xl border px-3 py-2 text-sm ${isDark ? 'border-slate-600 bg-slate-900/60 text-slate-100' : 'border-slate-300 bg-white text-slate-800'}`} />
        </div>
        {manualError ? <p className="mt-3 text-xs text-red-400">{manualError}</p> : null}
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={handleAddManualRow} className="rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-cyan-500/30 transition hover:-translate-y-0.5">Agregar a tabla</button>
          <button type="button" onClick={resetToNewCsv} className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${isDark ? 'border-slate-600 text-slate-100 hover:bg-slate-800' : 'border-slate-300 text-slate-800 hover:bg-slate-100'}`}>Crear CSV desde cero</button>
          <button type="button" onClick={handleDownloadUpdatedCsv} className={`rounded-xl border px-4 py-2 text-sm font-semibold transition ${isDark ? 'border-slate-600 text-slate-100 hover:bg-slate-800' : 'border-slate-300 text-slate-800 hover:bg-slate-100'}`}>Descargar CSV actualizado</button>
        </div>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label htmlFor="csv-upload" className={`inline-flex cursor-pointer items-center rounded-xl border px-4 py-2 text-sm font-semibold transition ${isDark ? 'border-slate-600 bg-slate-900/60 text-slate-100 hover:bg-slate-800' : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100'}`}>Seleccionar CSV</label>
        <input id="csv-upload" type="file" accept=".csv" onChange={handleFileUpload} className="hidden" />
        {fileName ? <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Archivo: {fileName}</p> : null}
      </div>

      {error ? <p className="mb-4 rounded-lg border border-red-400/40 bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p> : null}

      <div className="mb-4">
        <input type="text" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por cualquier campo..." className={`rounded-xl border px-3 py-2 text-sm ${isDark ? 'border-slate-600 bg-slate-900/60 text-slate-100 placeholder:text-slate-400' : 'border-slate-300 bg-white text-slate-800 placeholder:text-slate-400'}`} />
      </div>

      <div className="mb-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <p className={`mb-2 text-xs uppercase tracking-wide ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Filtro por origen</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setOriginFilter('todos')} className={`rounded-full border px-3 py-1.5 text-xs transition ${originFilter === 'todos' ? 'border-cyan-500 bg-cyan-500/20 font-semibold text-cyan-300' : isDark ? 'border-slate-600 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-100'}`}>Todos</button>
            {ALL_DESTINATIONS.map((origin) => {
              const inCsv = origins.includes(origin);
              const active = originFilter === normalize(origin);
              return <button key={origin} type="button" onClick={() => setOriginFilter(normalize(origin))} className={`rounded-full border px-3 py-1.5 text-xs transition ${active ? 'border-cyan-500 bg-cyan-500/20 text-cyan-300' : isDark ? 'border-slate-600 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-100'} ${inCsv ? 'font-extrabold' : 'font-medium opacity-80'}`}>{origin}</button>;
            })}
          </div>
        </div>

        <div>
          <p className={`mb-2 text-xs uppercase tracking-wide ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Filtro por destino</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setDestinationFilter('todos')} className={`rounded-full border px-3 py-1.5 text-xs transition ${destinationFilter === 'todos' ? 'border-cyan-500 bg-cyan-500/20 font-semibold text-cyan-300' : isDark ? 'border-slate-600 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-100'}`}>Todos</button>
            {ALL_DESTINATIONS.map((destination) => {
              const inCsv = destinationsInCsv.has(normalize(destination));
              const active = destinationFilter === normalize(destination);
              return <button key={destination} type="button" onClick={() => setDestinationFilter(normalize(destination))} className={`rounded-full border px-3 py-1.5 text-xs transition ${active ? 'border-cyan-500 bg-cyan-500/20 text-cyan-300' : isDark ? 'border-slate-600 text-slate-300 hover:bg-slate-800' : 'border-slate-300 text-slate-700 hover:bg-slate-100'} ${inCsv ? 'font-extrabold' : 'font-medium opacity-80'}`}>{destination}</button>;
            })}
          </div>
        </div>
      </div>

      <div className="mb-5 grid grid-cols-2 gap-2 md:grid-cols-4 lg:grid-cols-8">
        <div className={`rounded-lg border px-2 py-2 ${isDark ? 'border-slate-700 bg-slate-900/45' : 'border-slate-200 bg-slate-50'}`}><p className="text-[11px] text-slate-500">Total</p><p className="text-base font-semibold">{reports.total}</p></div>
        <div className={`rounded-lg border px-2 py-2 ${isDark ? 'border-slate-700 bg-slate-900/45' : 'border-slate-200 bg-slate-50'}`}><p className="text-[11px] text-slate-500">Barcelona</p><p className="text-base font-semibold">{reports.barcelonaCount}</p></div>
        <div className={`rounded-lg border px-2 py-2 ${isDark ? 'border-slate-700 bg-slate-900/45' : 'border-slate-200 bg-slate-50'}`}><p className="text-[11px] text-slate-500">Madrid</p><p className="text-base font-semibold">{reports.madridCount}</p></div>
        <div className={`rounded-lg border px-2 py-2 ${isDark ? 'border-slate-700 bg-slate-900/45' : 'border-slate-200 bg-slate-50'}`}><p className="text-[11px] text-slate-500">Bilbao</p><p className="text-base font-semibold">{reports.bilbaoCount}</p></div>
        <div className={`rounded-lg border px-2 py-2 ${isDark ? 'border-slate-700 bg-slate-900/45' : 'border-slate-200 bg-slate-50'}`}><p className="text-[11px] text-slate-500">Valencia</p><p className="text-base font-semibold">{reports.valenciaCount}</p></div>
        <div className={`rounded-lg border px-2 py-2 ${isDark ? 'border-slate-700 bg-slate-900/45' : 'border-slate-200 bg-slate-50'}`}><p className="text-[11px] text-slate-500">Especial/Peligrosa</p><p className="text-base font-semibold">{reports.specialOrDangerous}</p></div>
        <div className={`rounded-lg border px-2 py-2 ${isDark ? 'border-slate-700 bg-slate-900/45' : 'border-slate-200 bg-slate-50'}`}><p className="text-[11px] text-slate-500">Perecedera</p><p className="text-base font-semibold">{reports.perecederaCount}</p></div>
        <div className={`rounded-lg border px-2 py-2 ${isDark ? 'border-slate-700 bg-slate-900/45' : 'border-slate-200 bg-slate-50'}`}><p className="text-[11px] text-slate-500">% Madrid+Barcelona</p><p className="text-base font-semibold">{reports.madridBarcelonaShare}%</p></div>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className={`rounded-xl border p-3 ${isDark ? 'border-slate-700 bg-slate-900/45' : 'border-slate-200 bg-slate-50'}`}><p className="mb-2 text-sm font-semibold">Top destinos</p><ul className="space-y-1 text-sm">{reports.destinationRanking.map(([destination, count]) => (<li key={destination} className="flex justify-between"><span>{destination}</span><span className="font-semibold">{count}</span></li>))}</ul></div>
        <div className={`rounded-xl border p-3 ${isDark ? 'border-slate-700 bg-slate-900/45' : 'border-slate-200 bg-slate-50'}`}><p className="mb-2 text-sm font-semibold">Mercancias frecuentes</p><ul className="space-y-1 text-sm">{reports.topCargo.map(([cargo, count]) => (<li key={cargo} className="flex justify-between"><span>{cargo}</span><span className="font-semibold">{count}</span></li>))}</ul></div>
        <div className={`rounded-xl border p-3 ${isDark ? 'border-slate-700 bg-slate-900/45' : 'border-slate-200 bg-slate-50'}`}><p className="mb-2 text-sm font-semibold">Top destinatarios</p><ul className="space-y-1 text-sm">{reports.topRecipients.map(([recipient, count]) => (<li key={recipient} className="flex justify-between"><span>{recipient}</span><span className="font-semibold">{count}</span></li>))}</ul></div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[1080px] text-left text-sm">
          <thead>
            <tr className={isDark ? 'text-slate-300' : 'text-slate-700'}>{REQUIRED_COLUMNS.map((column) => <th key={column} className="px-3 py-2">{column}</th>)}</tr>
          </thead>
          <tbody>
            {filteredRows.map((row, index) => (
              <tr key={`${row.Id || 'id'}-${index}`} className={`border-t ${isDark ? 'border-slate-700 text-slate-300' : 'border-slate-200 text-slate-700'}`}>
                {REQUIRED_COLUMNS.map((column) => <td key={column} className="px-3 py-2">{row[column]}</td>)}
              </tr>
            ))}
            {filteredRows.length === 0 ? (
              <tr><td colSpan={REQUIRED_COLUMNS.length} className="px-3 py-4 text-center text-sm text-slate-500">No hay registros para mostrar con los filtros actuales.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default CsvAnalytics;
