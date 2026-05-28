import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import GameView from './pages/GameView';
import Navbar from './components/Navbar';
import StudyHome from './pages/StudyHome';
import OpeningsBrowser from './pages/OpeningsBrowser';
import OpeningDetail from './pages/OpeningDetail';
import EndgamesBrowser from './pages/EndgamesBrowser';
import EndgameStudy from './pages/EndgameStudy';
import './index.css';

function App() {
  return (
    <Router>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/game/:gameId" element={<GameView />} />
          <Route path="/study" element={<StudyHome />} />
          <Route path="/study/openings" element={<OpeningsBrowser />} />
          <Route path="/study/openings/:eco" element={<OpeningDetail />} />
          <Route path="/study/endgames" element={<EndgamesBrowser />} />
          <Route path="/study/endgames/:category" element={<EndgameStudy />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
