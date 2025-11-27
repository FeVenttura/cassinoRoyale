import React, { useState, useEffect } from 'react';
import RouletteWheel from './RouletteWheel';
import Login from './Login';
import './App.css';

function App() {
  // 1. Inicializamos o estado buscando no localStorage primeiro
  const [user, setUser] = useState(() => {
    return localStorage.getItem('casinoUser'); 
  });

  // Função para entrar
  const handleLogin = (username) => {
    setUser(username);
    // 2. Salvamos no navegador ao logar
    localStorage.setItem('casinoUser', username);
  };

  // Função para sair
  const handleLogout = () => {
    setUser(null);
    // 3. Removemos do navegador ao sair
    localStorage.removeItem('casinoUser');
  };

  // Se não tiver usuário, mostra Login
  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  // Se tiver usuário, mostra o Jogo
  return (
    <div className="App">
      <header className="app-header">
        <div className="logo">🎰 A CASA SEMPRE GANHA</div>
        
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
        <RouletteWheel />
      </main>
    </div>
  );
}

export default App;