import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import NavigationPane from './components/layout/NavigationPane.js';
import Footer from './components/layout/Footer.js';
import FinancialImpactPage from './pages/FinancialImpactPage.js';
import ClaimsSummaryPage from './pages/ClaimsSummaryPage.js';
import './App.css';

export default function App() {
  const [navCollapsed, setNavCollapsed] = useState(false);

  return (
    <div className="app">
      <div className={`app__body${navCollapsed ? ' app__body--nav-collapsed' : ''}`}>
        <NavigationPane collapsed={navCollapsed} onToggleCollapsed={() => setNavCollapsed((value) => !value)} />
        <main className="app__main">
          <Routes>
            <Route index element={<Navigate to="/financial-impact" replace />} />
            <Route path="/financial-impact" element={<FinancialImpactPage wide={navCollapsed} />} />
            <Route path="/claims-summary" element={<ClaimsSummaryPage />} />
            <Route path="*" element={<Navigate to="/financial-impact" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
