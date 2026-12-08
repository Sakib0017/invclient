import { useEffect, useState } from 'react';
import axios from 'axios';

function App() {
  const [status, setStatus] = useState('Connecting...');

  useEffect(() => {
    axios
      .get('/api/health')
      .then((res) => setStatus(res.data.message))
      .catch(() => setStatus('Failed to connect to server'));
  }, []);

  return (
    <div style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
      <h1>MERN Stack Ready</h1>
      <p>Backend Status: <strong>{status}</strong></p>
    </div>
  );
}

export default App;