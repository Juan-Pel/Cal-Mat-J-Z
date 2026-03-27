import React, { useState } from 'react';
import { DeterminantPage } from './pages/DeterminantPage';
import { MultiplicationPage } from './pages/MultiplicationPage';
import { InversePage } from './pages/InversePage';
import { TransposePage } from './pages/TransposePage';
import { AddSubPage } from './pages/AddSubPage';
import { RankPage } from './pages/RankPage';
import { PowerPage } from './pages/PowerPage';
import { GaussJordanPage } from './pages/GaussJordanPage';
import { CramerPage } from './pages/CramerPage';
import { InverseMethodPage } from './pages/InverseMethodPage';

type Page =
  | 'home'
  | 'multiplication'
  | 'determinant'
  | 'inverse'
  | 'gaussJordan'
  | 'cramer'
  | 'rank'
  | 'power'
  | 'transpose'
  | 'addSub'
  | 'inverseMethod';

const menuItems: { id: Page; label: string; icon: string }[] = [
  { id: 'multiplication', label: 'Multiplicación de matrices', icon: '✕' },
  { id: 'determinant', label: 'Determinante', icon: '|A|' },
  { id: 'inverse', label: 'Matriz inversa', icon: 'A⁻¹' },
  { id: 'gaussJordan', label: 'Método de Gauss-Jordan', icon: '⇢' },
  { id: 'cramer', label: 'Regla de Cramer', icon: 'Δ' },
  { id: 'rank', label: 'Rango de una matriz', icon: 'ρ' },
  { id: 'power', label: 'Potencias de matrices', icon: 'Aⁿ' },
  { id: 'transpose', label: 'Matriz transpuesta', icon: 'Aᵀ' },
  { id: 'addSub', label: 'Suma/Resta de matrices', icon: '±' },
  { id: 'inverseMethod', label: 'Método de matriz inversa', icon: '⁻¹b' },
];

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderPage = () => {
    switch (currentPage) {
      case 'multiplication': return <MultiplicationPage />;
      case 'determinant': return <DeterminantPage />;
      case 'inverse': return <InversePage />;
      case 'gaussJordan': return <GaussJordanPage />;
      case 'cramer': return <CramerPage />;
      case 'rank': return <RankPage />;
      case 'power': return <PowerPage />;
      case 'transpose': return <TransposePage />;
      case 'addSub': return <AddSubPage />;
      case 'inverseMethod': return <InverseMethodPage />;
      default: return <HomePage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="text-center py-4">
        <button
          onClick={() => { setCurrentPage('home'); setMobileMenuOpen(false); }}
          className="inline-block cursor-pointer bg-transparent border-none"
        >
          <div className="flex items-center justify-center gap-3">
            <div className="text-3xl">📐</div>
            <div>
              <h1 className="text-[#efefef] text-2xl font-bold m-0" style={{ fontFamily: 'Times New Roman' }}>
                MatrixCalc
              </h1>
              <div className="text-xs text-[#888]">Calculadora de Matrices</div>
            </div>
          </div>
        </button>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-3 pb-8">
        <div className="bg-[#424143] shadow-[0_0_5px_#000_inset] rounded-lg">
          {/* Top Bar */}
          <div className="flex items-center justify-between p-3 border-b border-[#333]">
            <div className="flex items-center gap-2">
              <button
                onClick={() => { setCurrentPage('home'); setMobileMenuOpen(false); }}
                className="p-2 hover:bg-[#555] rounded cursor-pointer bg-transparent border-none"
                title="Inicio"
              >
                <span className="text-white text-lg">🏠</span>
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 hover:bg-[#555] rounded cursor-pointer bg-transparent border-none"
                title="Menú"
              >
                <span className="text-white text-lg">☰</span>
              </button>
            </div>
            {currentPage !== 'home' && (
              <button
                onClick={() => setCurrentPage('home')}
                className="text-[#d37e0c] text-sm hover:underline cursor-pointer bg-transparent border-none"
              >
                ← Volver al inicio
              </button>
            )}
          </div>

          {/* Mobile Menu Dropdown */}
          {mobileMenuOpen && (
            <nav className="border-b border-[#333] fade-in">
              <ul className="list-none m-0 p-0">
                {menuItems.map(item => (
                  <li key={item.id} className="border-b border-[#555] last:border-b-0">
                    <button
                      onClick={() => {
                        setCurrentPage(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full text-left px-4 py-3 cursor-pointer border-none transition-colors duration-200 flex items-center gap-3 ${
                        currentPage === item.id
                          ? 'bg-[#d37e0c] text-white'
                          : 'bg-transparent text-[#b5b5b5] hover:bg-[#d37e0c] hover:text-white'
                      }`}
                    >
                      <span className="w-8 text-center font-mono text-sm opacity-70">{item.icon}</span>
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {/* Page Content */}
          <div className="p-4 sm:p-6 min-h-[400px]">
            {renderPage()}
          </div>
        </div>

        {/* Footer */}
        <footer className="text-center mt-6 text-sm">
          <div className="awesome-hr" />
          <nav className="mb-3">
            <span className="text-[#888]">
              Calculadora de Matrices — Herramienta gratuita con soluciones paso a paso
            </span>
          </nav>
          <div className="awesome-hr" />
          <div className="flex justify-between items-center text-xs text-[#888] mt-3">
            <span>© MatrixCalc 2024 - 2026</span>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="text-[#d37e0c] hover:underline cursor-pointer bg-transparent border-none text-xs"
            >
              ▲ Arriba
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}

interface HomePageProps {
  onNavigate: (page: Page) => void;
}

const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  return (
    <div className="fade-in">
      <h1
        className="text-right text-[#efefef] text-2xl sm:text-3xl mb-4"
        style={{ fontFamily: 'Times New Roman', textShadow: '2px 2px 3px black' }}
      >
        Calculadora de Matrices Sr.X
      </h1>
      <div className="awesome-hr" />

      <div className="mb-6">
        <p className="mb-3">
          Descubre otras funciones <b className="text-[#efefef]">calculadora de matrices</b> gratuita y avanzada.
          Proporciona todas las operaciones esenciales de matrices y métodos para resolver sistemas de
          ecuaciones lineales simultáneas, convirtiéndola en una herramienta perfecta para estudiantes,
          ingenieros y matemáticos.
        </p>
        <p className="mb-3">
          Desde tareas básicas hasta problemas del mundo real, esta calculadora de matrices te tiene cubierto.
        </p>
      </div>

      {/* Feature Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-[#363538] rounded-lg p-4 border border-[#555]">
          <h3 className="text-[#d37e0c] font-bold mb-2 text-sm"> Paso a Paso</h3>
          <p className="text-xs">
            Soluciones detalladas paso a paso, invaluables para estudiantes.
          </p>
        </div>
        <div className="bg-[#363538] rounded-lg p-4 border border-[#555]">
          <h3 className="text-[#d37e0c] font-bold mb-2 text-sm"> Eficiencia</h3>
          <p className="text-xs">
            Resultados instantáneos que tomarían horas de forma manual.
          </p>
        </div>
        <div className="bg-[#363538] rounded-lg p-4 border border-[#555]">
          <h3 className="text-[#d37e0c] font-bold mb-2 text-sm"> Precisión</h3>
          <p className="text-xs">
            Elimina errores aritméticos y asegura resultados consistentes.
          </p>
        </div>
      </div>

      <div className="awesome-hr" />

      {/* Operations Menu */}
      <nav className="mb-6">
        <ul className="list-none m-0 p-0 overflow-hidden rounded-lg">
          {menuItems.map(item => (
            <li key={item.id} className="border-b border-[#6c6c6c] last:border-b-0">
              <button
                onClick={() => onNavigate(item.id)}
                className="w-full text-left px-5 py-4 bg-transparent border-none text-[#b5b5b5] cursor-pointer hover:text-white hover:bg-[#d37e0c] transition-all duration-200 flex items-center gap-4 group"
              >
                <span className="w-10 h-10 flex items-center justify-center bg-[#363538] rounded-lg font-mono text-sm text-[#d37e0c] group-hover:bg-[#b96f0b] group-hover:text-white transition-colors">
                  {item.icon}
                </span>
                <span className="text-base">{item.label}</span>
                <span className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">→</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="awesome-hr" />

      <div className="text-center">
        <p className="text-sm italic">
          Experimenta el poder y la conveniencia de esta calculadora de matrices avanzada creada por el dios J-P. 
        </p>
      </div>
    </div>
  );
};

export default App;
