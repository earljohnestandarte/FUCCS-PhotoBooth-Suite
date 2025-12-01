import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import CaptureStation from './components/CaptureStation';
import CaptureLanding from './components/CaptureLanding';
import LayoutSelector from './components/layouts/LayoutSelector';
import DisplayGallery from './components/DisplayGallery';
import HomePage from './components/HomePage';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/capture" element={<CaptureLanding />} />
          <Route path="/capture/classic" element={<CaptureStation />} />
          <Route path="/capture/photostrips" element={<CaptureStation />} />
          <Route path="/gallery" element={<DisplayGallery />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
