import { useTheme } from './hooks/useTheme';
import Layout from './components/Layout/Layout';
import CargoForm from './components/CargoForm/CargoForm';
import ParticleBackground from './components/UI/ParticleBackground';

function App() {
  const { isDark } = useTheme();

  return (
    <div className={`app-shell min-h-screen ${isDark ? 'theme-dark' : 'theme-light'}`}>
      <ParticleBackground isDark={isDark} />
      <Layout>
        <CargoForm />
      </Layout>
    </div>
  );
}

export default App;
