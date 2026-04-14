import { useMemo } from 'react';
import { Particles } from 'react-tsparticles';

const ParticleBackground = ({ isDark }) => {
  const options = useMemo(
    () => ({
      background: { color: { value: 'transparent' } },
      fpsLimit: 60,
      particles: {
        color: {
          value: isDark
            ? ['#22d3ee', '#2dd4bf', '#f8fafc', '#0ea5e9']
            : ['#0f766e', '#0891b2', '#1d4ed8', '#334155'],
        },
        links: {
          enable: false,
        },
        move: {
          direction: 'none',
          enable: true,
          outModes: { default: 'out' },
          speed: isDark ? 1.4 : 1,
          random: true,
          straight: false,
        },
        number: {
          density: { enable: true, area: 700 },
          value: isDark ? 180 : 130,
        },
        opacity: {
          value: isDark ? { min: 0.2, max: 0.7 } : { min: 0.12, max: 0.35 },
          animation: { enable: true, speed: 0.8, minimumValue: 0.08 },
        },
        shape: { type: 'circle' },
        size: {
          value: { min: 1, max: 5 },
          animation: { enable: true, speed: 2.5, minimumValue: 0.2 },
        },
      },
      interactivity: {
        events: {
          onHover: { enable: true, mode: 'grab' },
          resize: true,
        },
        modes: {
          grab: {
            distance: 120,
            links: {
              opacity: isDark ? 0.25 : 0.15,
              color: isDark ? '#67e8f9' : '#0f766e',
            },
          },
        },
      },
      detectRetina: true,
    }),
    [isDark],
  );

  return <Particles id="tsparticles" options={options} className="fixed inset-0 -z-10" />;
};

export default ParticleBackground;
