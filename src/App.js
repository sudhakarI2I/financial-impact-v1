import { useState } from 'react';
import NavigationPane from './components/layout/NavigationPane.js';
import Footer from './components/layout/Footer.js';
import FinancialImpactPage from './pages/FinancialImpactPage.js';
import './App.css';

export default function App() {
  const [activeItem, setActiveItem] = useState('financial-impact');
  const [navCollapsed, setNavCollapsed] = useState(false);

  return (
    <div className="app">
      <div className={`app__body${navCollapsed ? ' app__body--nav-collapsed' : ''}`}>
        <NavigationPane
          activeItem={activeItem}
          onSelect={setActiveItem}
          collapsed={navCollapsed}
          onToggleCollapsed={() => setNavCollapsed((value) => !value)}
        />
        <main className="app__main">
          <FinancialImpactPage wide={navCollapsed} />
        </main>
      </div>
      <Footer />
    </div>
  );
}
