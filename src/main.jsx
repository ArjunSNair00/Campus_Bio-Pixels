import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/base.css';
import './styles/hud.css';
import './styles/dossier.css';
import './styles/puppyLab.css';
import './styles/responsive-fixes.css';

createRoot(document.getElementById('root')).render(<App />);
