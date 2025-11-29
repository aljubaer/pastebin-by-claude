import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import CreatePaste from './components/CreatePaste';
import ViewPaste from './components/ViewPaste';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <header className="app-header">
          <h1>📋 SimplePaste</h1>
          <p>Share text snippets easily</p>
        </header>
        <Routes>
          <Route path="/" element={<CreatePaste />} />
          <Route path="/:id" element={<ViewPaste />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;