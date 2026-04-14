import { useTheme } from '../../hooks/useTheme';

const ToggleField = ({ label, name, value, onChange, description }) => {
  const { isDark } = useTheme();

  const handleToggle = () => {
    onChange({ target: { name, type: 'checkbox', checked: !value } });
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      className={`flex w-full items-center justify-between rounded-xl border p-3 text-left transition ${
        value
          ? isDark
            ? 'border-cyan-500/60 bg-cyan-500/10'
            : 'border-cyan-500/50 bg-cyan-50'
          : isDark
            ? 'border-slate-700 bg-slate-900/45 hover:border-slate-500'
            : 'border-slate-300 bg-white/70 hover:border-slate-400'
      }`}
    >
      <div>
        <p className={`text-sm font-semibold ${isDark ? 'text-slate-100' : 'text-slate-800'}`}>{label}</p>
        {description ? <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>{description}</p> : null}
      </div>
      <span
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
          value ? 'bg-cyan-500' : isDark ? 'bg-slate-600' : 'bg-slate-300'
        }`}
      >
        <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${value ? 'translate-x-6' : 'translate-x-1'}`} />
      </span>
    </button>
  );
};

export default ToggleField;
