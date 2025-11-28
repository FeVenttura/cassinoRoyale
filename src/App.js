import React, { useState, useEffect } from 'react';
import RouletteWheel from './RouletteWheel';
import Login from './Login';
import './App.css';

function App() {
  // 1. Usuário
  const [user, setUser] = useState(() => localStorage.getItem('casinoUser'));

  // 2. Saldos
  const [playerBalance, setPlayerBalance] = useState(1000);
  const [houseBalance, setHouseBalance] = useState(1000000);

  // 3. HISTÓRICO GLOBAL (Novo)
  // Carrega do localStorage ou inicia vazio
  const [globalHistory, setGlobalHistory] = useState(() => {
    const saved = localStorage.getItem('casinoGlobalHistory');
    return saved ? JSON.parse(saved) : [];
  });

  // Função para adicionar um registro ao histórico
  const addHistoryLog = (logData) => {
    const newLog = {
      id: Date.now(),
      user: user, // Vincula ao usuário atual
      date: new Date().toLocaleString('pt-BR'),
      ...logData
    };
    
    const updatedHistory = [newLog, ...globalHistory];
    setGlobalHistory(updatedHistory);
    localStorage.setItem('casinoGlobalHistory', JSON.stringify(updatedHistory));
  };

  const handleLogin = (username) => {
    setUser(username);
    localStorage.setItem('casinoUser', username);
    setPlayerBalance(1000);
    setHouseBalance(1000000);
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('casinoUser');
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="App">
      <header className="app-header">
        <div className="logo">🎰 A CASA SEMPRE GANHA</div>
        
        {/* BANCA DA CASA */}
        <div className="house-bank-display">
            <span className="bank-label">Banca da Casa</span>
            <span className="bank-value">${houseBalance.toLocaleString()}</span>
        </div>

        <div className="header-right">
            <div className="version">
                Olá, <span className="user-highlight">{user}</span>
            </div>
            <button className="btn-logout" onClick={handleLogout}>
                Sair
            </button>
        </div>
      </header>
      
      <main className="game-wrapper">
        <RouletteWheel 
            playerBalance={playerBalance} 
            setPlayerBalance={setPlayerBalance}
            setHouseBalance={setHouseBalance}
            // Passamos a função de log e o histórico filtrado para o usuário
            addHistoryLog={addHistoryLog}
            userHistory={globalHistory.filter(log => log.user === user)}
        />
      </main>
    </div>
  );
}

export default App;