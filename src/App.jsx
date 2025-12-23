import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './Layout';
import ConnectionPage from './pages/ConnectionPage';
import TableSelectionPage from './pages/TableSelectionPage';
import AnalysisPage from './pages/AnalysisPage';
import ConvertPage from './pages/ConvertPage';
import AgentPage from './pages/AgentPage';
import MetaDictionaryPage from './pages/MetaDictionaryPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/connect" replace />} />
          <Route path="connect" element={<ConnectionPage />} />
          <Route path="select" element={<TableSelectionPage />} />
          <Route path="dictionary" element={<MetaDictionaryPage />} />
          <Route path="analyze" element={<AnalysisPage />} />
          <Route path="convert" element={<ConvertPage />} />
          <Route path="agent" element={<AgentPage />} />
          <Route path="*" element={<Navigate to="/connect" replace />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
