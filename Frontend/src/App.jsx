import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppRoutes from './routes/AppRoutes';
import Footer from './components/Footer';

/**
 * Main App component
 */
function App() {
  return (
    <BrowserRouter>
      <div className="App">
        <AppRoutes />
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;