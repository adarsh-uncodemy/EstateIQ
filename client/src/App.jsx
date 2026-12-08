import { Routes, Route, NavLink } from 'react-router-dom';
import Compare from './pages/Compare.jsx';
import Trends from './pages/Trends.jsx';
import Calculator from './pages/Calculator.jsx';

export default function App() {
  return (
    <>
      <header className="bar">
        <div className="bar-in">
          <span className="logo"><i>IQ</i> EstateIQ</span>
          <nav>
            <NavLink to="/" end>Compare areas</NavLink>
            <NavLink to="/trends">Price trends</NavLink>
            <NavLink to="/yield">Rental yield</NavLink>
            <NavLink to="/returns">Investment return</NavLink>
          </nav>
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Compare />} />
          <Route path="/trends" element={<Trends />} />
          <Route path="/yield" element={<Calculator key="yield" mode="yield" />} />
          <Route path="/returns" element={<Calculator key="roi" mode="roi" />} />
        </Routes>
      </main>
      <footer className="foot"><div className="foot-in"><span><b>EstateIQ</b> · Property price, rental and investment analysis</span><span>Built with MongoDB, Express, React and Node.js. Figures are estimates.</span></div></footer>
    </>
  );
}
