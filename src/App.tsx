import React, { Suspense, useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import styled, { ThemeProvider, keyframes } from 'styled-components';

import Header from './components/Header';
import Footer from './components/Footer';
import LoadingScreen from './components/LoadingScreen';
import RolagemDaPagina from './components/RolagemDaPagina';
import ErrorBoundary from './components/ErrorBoundary';
import GlobalStyles, { lightTheme, darkTheme } from './styles/GlobalStyles.js';
import { ThemeModeProvider, useTheme } from './context/ThemeContext';
import { guardarSemana } from './services/liturgia';

// Cada página só é baixada quando alguém abre a rota
const Home = React.lazy(() => import('./pages/Home'));
const Santos = React.lazy(() => import('./pages/Santos'));
const Santo = React.lazy(() => import('./pages/Santo'));
const Oracao = React.lazy(() => import('./pages/Oracao'));
const Calendario = React.lazy(() => import('./pages/Calendario'));
const Blog = React.lazy(() => import('./pages/Blog'));
const Sobre = React.lazy(() => import('./pages/Sobre'));
const Laudes = React.lazy(() => import('./pages/Laudes'));
const LiturgiaDiaria = React.lazy(() => import('./pages/LiturgiaDiaria'));
const Biblia = React.lazy(() => import('./pages/Biblia'));
const TercoGuiado = React.lazy(() => import('./pages/TercoGuiado'));
const CelularPost = React.lazy(() => import('./pages/Blog/CelularPost'));
const Privacidade = React.lazy(() => import('./pages/Privacidade'));
const Termos = React.lazy(() => import('./pages/Termos'));
const NaoEncontrada = React.lazy(() => import('./pages/NaoEncontrada'));

const AppContainer = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  min-height: 100vh;
  min-height: 100dvh;
`;

// Cada página entra com um esmaecido curto, feito em CSS
const aparecer = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const MainContent = styled.main`
  flex: 1;
  width: 100%;
  /* instalado no iPhone o topo fica mais alto (desce o entalhe): a página desce junto */
  padding-top: var(--seguro-topo);
  display: flex;
  flex-direction: column;
  overflow-x: hidden;
  animation: ${aparecer} var(--tempo-pagina) var(--curva);

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }

  /* Páginas com max-width + margin auto encolhiam para o tamanho do conteúdo, e as abas
     roláveis da liturgia alargavam a tela no celular. Largura fixa em 100% resolve. */
  > * {
    width: 100%;
    min-width: 0;
  }
`;

const ThemedApp: React.FC = () => {
  const { isDarkMode } = useTheme();
  const location = useLocation();

  // A barra de status do celular acompanha a cor do topo, no claro e no escuro.
  // Nas páginas dos santos quem manda na cor é a própria página (CascaDoSanto).
  useEffect(() => {
    if (document.documentElement.style.getPropertyValue('--topo-fundo')) return;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', isDarkMode ? '#0A0E16' : '#10203C');
  }, [isDarkMode, location.pathname]);

  // Com internet, deixa a liturgia da semana guardada no aparelho (uma vez por dia).
  // Espera um pouco para não disputar a rede com a página que está abrindo.
  useEffect(() => {
    const espera = window.setTimeout(() => {
      guardarSemana();
    }, 3000);
    return () => window.clearTimeout(espera);
  }, []);

  return (
    <ThemeProvider theme={isDarkMode ? darkTheme : lightTheme}>
      <GlobalStyles />
      <ErrorBoundary>
        <AppContainer>
          <Helmet>
            <title>Apenas um Católico - Evangelização e Devoção</title>
            <meta
              name="description"
              content="Site católico dedicado à evangelização e devoção aos santos. Conheça a história dos santos, orações e reflexões espirituais."
            />
          </Helmet>

          <Header />

          <MainContent id="main-content" key={location.pathname}>
            <RolagemDaPagina />
            <ErrorBoundary>
              <Suspense fallback={<LoadingScreen variant="inline" />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/santos" element={<Santos />} />
                  <Route path="/santos/:slug" element={<Santo />} />
                  <Route path="/oracao" element={<Oracao />} />
                  <Route path="/calendario" element={<Calendario />} />
                  <Route path="/blog" element={<Blog />} />
                  <Route path="/blog/celular" element={<CelularPost />} />
                  <Route path="/sobre" element={<Sobre />} />
                  <Route path="/laudes" element={<Laudes />} />
                  <Route path="/liturgia-diaria" element={<LiturgiaDiaria />} />
                  <Route path="/biblia" element={<Biblia />} />
                  <Route path="/terco" element={<TercoGuiado />} />
                  <Route path="/privacidade" element={<Privacidade />} />
                  <Route path="/termos" element={<Termos />} />
                  <Route path="*" element={<NaoEncontrada />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </MainContent>

          <Footer />
        </AppContainer>
      </ErrorBoundary>
    </ThemeProvider>
  );
};

const App: React.FC = () => (
  <ThemeModeProvider>
    <ThemedApp />
  </ThemeModeProvider>
);

export default App;
