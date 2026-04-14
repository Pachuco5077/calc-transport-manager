import { useTheme } from '../../hooks/useTheme';

const SelectField = ({ label, name, value, onChange, options, error, placeholder }) => {
  const { isDark } = useTheme();

  return (
    <div className="space-y-1.5">
      <label htmlFor={name} className={`block text-sm font-medium ${isDark ? 'text-slate-200' : 'text-slate-700'}`}>
        {label}
      </label>
      <select
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        className={`w-full rounded-xl border px-3.5 py-2.5 text-sm transition focus:outline-none focus:ring-2 ${
          isDark
            ? 'border-slate-600/80 bg-slate-900/60 text-slate-100 focus:ring-cyan-500/50'
            : 'border-slate-300 bg-white/90 text-slate-800 focus:ring-cyan-500/40'
        } ${error ? 'border-red-500 focus:ring-red-400/40' : ''}`}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? <p className="text-xs text-red-500">{error}</p> : null}
    </div>
  );
};

export default SelectField;
