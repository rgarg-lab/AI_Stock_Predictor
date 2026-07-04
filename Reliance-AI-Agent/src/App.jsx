import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/ui/Navbar';
import Chatbot from './components/chatbot/Chatbot';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Pipeline from './pages/Pipeline';
import Metrics from './pages/Metrics';
import About from './pages/About';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/pipeline" element={<Pipeline />} />
        <Route path="/metrics" element={<Metrics />} />
        <Route path="/about" element={<About />} />
      </Routes>
      <Chatbot />
    </BrowserRouter>
  );
}
