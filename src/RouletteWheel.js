import React, { useState, useEffect } from 'react';
import './RouletteWheel.css';
import { Line } from 'react-chartjs-2';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Notification = ({ message, type }) => {
  if (!message) return null;
  return (
    <div className={`toast-notification ${type}`}>
      {type === 'win' ? '🤑' : '⚠️'} {message}
    </div>
  );
};

const GameOverScreen = ({ onReset }) => {
  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h1>BANCA QUEBRADA</h1>
        <p>A casa sempre ganha no final</p>
        <button onClick={onReset}>Recomeçar</button>
      </div>
    </div>
  );
};

const RouletteWheel = () => {
  const [selectedNumber, setSelectedNumber] = useState(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [balance, setBalance] = useState(1000);
  const [betAmount, setBetAmount] = useState(0);
  const [betOption, setBetOption] = useState('number');
  const [betDetails, setBetDetails] = useState(null);
  const [balanceHistory, setBalanceHistory] = useState([1000]);
  const [notification, setNotification] = useState({ message: '', type: '' });
  const [isGameOver, setIsGameOver] = useState(false);
  const [rotation, setRotation] = useState(0);

  const numbers2 = [
    { number: 0, color: "green" }, { number: 32, color: "red" }, { number: 15, color: "black" },
    { number: 19, color: "red" }, { number: 4, color: "black" }, { number: 21, color: "red" },
    { number: 2, color: "black" }, { number: 25, color: "red" }, { number: 17, color: "black" },
    { number: 34, color: "red" }, { number: 6, color: "black" }, { number: 27, color: "red" },
    { number: 13, color: "black" }, { number: 36, color: "red" }, { number: 11, color: "black" },
    { number: 30, color: "red" }, { number: 8, color: "black" }, { number: 23, color: "red" },
    { number: 10, color: "black" }, { number: 5, color: "red" }, { number: 24, color: "black" },
    { number: 16, color: "red" }, { number: 33, color: "black" }, { number: 1, color: "red" },
    { number: 20, color: "black" }, { number: 14, color: "red" }, { number: 31, color: "black" },
    { number: 9, color: "red" }, { number: 22, color: "black" }, { number: 18, color: "red" },
    { number: 29, color: "black" }, { number: 7, color: "red" }, { number: 28, color: "black" },
    { number: 12, color: "red" }, { number: 35, color: "black" }, { number: 3, color: "red" },
    { number: 26, color: "black" },
  ];

  const showNotification = (message, type = 'loss', duration = 3000) => {
    setNotification({ message, type });
    setTimeout(() => { setNotification({ message: '', type: '' }); }, duration);
  };

  const placeBet = () => {
    if (betDetails === null || betDetails === "") { showNotification('Selecione uma aposta válida.'); return; }
    if (betOption === 'number' && (betDetails < 1 || betDetails > 36)) { showNotification('Número inválido.'); return; }
    if (betAmount <= 0) { showNotification('Valor deve ser positivo.'); return; }
    if (betAmount > balance) { showNotification('Saldo insuficiente.'); return; }
    spinWheel();
  };

  const spinWheel = () => {
    setIsSpinning(true);
    const winningIndex = Math.floor(Math.random() * numbers2.length);
    const winningData = numbers2[winningIndex];

    // Lógica original de rotação que funcionava perfeitamente
    const sliceAngle = 360 / numbers2.length;
    const destinationAngle = 270 - (winningIndex * sliceAngle);
    const extraSpins = 5 * 360;
    const newRotation = rotation - (rotation % 360) + extraSpins + destinationAngle;
    
    setRotation(newRotation);

    setTimeout(() => {
      const winningNumber = winningData.number;
      let winnings = 0;
      const redNumbers = numbers2.filter(n => n.color === 'red').map(n => n.number);
      const blackNumbers = numbers2.filter(n => n.color === 'black').map(n => n.number);

      if (betOption === 'number' && betDetails === winningNumber) winnings = betAmount * 36;
      else if (betOption === 'redBlack' && ((betDetails === 'red' && redNumbers.includes(winningNumber)) || (betDetails === 'black' && blackNumbers.includes(winningNumber)))) winnings = betAmount * 2;
      else if (betOption === 'evenOdd' && ((betDetails === 'even' && winningNumber % 2 === 0 && winningNumber !== 0) || (betDetails === 'odd' && winningNumber % 2 !== 0))) winnings = betAmount * 2;
      else if (betOption === 'lowHigh' && ((betDetails === 'low' && winningNumber >= 1 && winningNumber <= 18) || (betDetails === 'high' && winningNumber >= 19 && winningNumber <= 36))) winnings = betAmount * 2;
      else if (betOption === 'dozen' && ((betDetails === 'dozen1' && winningNumber >= 1 && winningNumber <= 12) || (betDetails === 'dozen2' && winningNumber >= 13 && winningNumber <= 24) || (betDetails === 'dozen3' && winningNumber >= 25 && winningNumber <= 36))) winnings = betAmount * 3;

      const finalBalance = balance - betAmount + winnings;
      setBalance(finalBalance);
      setBalanceHistory(prev => [...prev, finalBalance]);
      setSelectedNumber(winningNumber);
      setIsSpinning(false);

      if (winnings > 0) showNotification(`Ganhou +$${winnings - betAmount}!`, 'win');
      else showNotification('Perdeu, tente novamente!', 'loss');
    }, 4000);
  };

  useEffect(() => {
    if (balance <= 0 && !isSpinning) setIsGameOver(true);
  }, [balance, isSpinning]);

  const resetGame = () => {
    setBalance(1000);
    setBalanceHistory([1000]);
    setSelectedNumber(null);
    setBetAmount(0);
    setBetDetails(null);
    setIsGameOver(false);
  };

  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: { x: { display: false }, y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b' } } }
  };
  const chartData = {
    labels: balanceHistory.map((_, i) => i),
    datasets: [{
      data: balanceHistory, borderColor: '#3b82f6', backgroundColor: 'rgba(59, 130, 246, 0.1)', borderWidth: 2, pointRadius: 0, fill: true, tension: 0.4
    }]
  };

  return (
    <div className="desktop-grid">
      {isGameOver && <GameOverScreen onReset={resetGame} />}
      <Notification message={notification.message} type={notification.type} />

      {/* --- ESQUERDA: CONTROLES --- */}
      <section className="col-left panel">
        <div className="balance-display">
            <span className="label">Saldo Disponível</span>
            <div className={`value ${balance < 500 ? 'low' : ''}`}>
                ${balance.toLocaleString()}
            </div>
        </div>

        <div className="bet-controls">
            <h3 className="section-header">Configurar Aposta</h3>
            
            <div className="tabs-container">
                {['number', 'redBlack', 'evenOdd', 'lowHigh', 'dozen'].map(type => (
                    <button 
                        key={type}
                        className={betOption === type ? 'active' : ''} 
                        onClick={() => { setBetOption(type); setBetDetails(null); }}
                    >
                        {type === 'number' ? 'Nº' : type === 'redBlack' ? 'Cor' : type === 'evenOdd' ? 'Par' : type === 'lowHigh' ? 'Alto' : 'Dúzias'}
                    </button>
                ))}
            </div>

            <div className="selection-area">
                {betOption === 'number' && (
                    <input type="number" className="big-input" placeholder="Nº (1-36)" min="1" max="36" onChange={(e) => setBetDetails(parseInt(e.target.value))} />
                )}
                {betOption === 'redBlack' && (
                    <div className="btn-group">
                        <button className={`opt-btn red ${betDetails==='red'?'active':''}`} onClick={()=>setBetDetails('red')}>Vermelho</button>
                        <button className={`opt-btn black ${betDetails==='black'?'active':''}`} onClick={()=>setBetDetails('black')}>Preto</button>
                    </div>
                )}
                {betOption === 'evenOdd' && (
                    <div className="btn-group">
                        <button className={`opt-btn ${betDetails==='even'?'active':''}`} onClick={()=>setBetDetails('even')}>Par</button>
                        <button className={`opt-btn ${betDetails==='odd'?'active':''}`} onClick={()=>setBetDetails('odd')}>Ímpar</button>
                    </div>
                )}
                 {betOption === 'lowHigh' && (
                    <div className="btn-group">
                        <button className={`opt-btn ${betDetails==='low'?'active':''}`} onClick={()=>setBetDetails('low')}>1 - 18</button>
                        <button className={`opt-btn ${betDetails==='high'?'active':''}`} onClick={()=>setBetDetails('high')}>19 - 36</button>
                    </div>
                )}
                 {betOption === 'dozen' && (
                    <div className="btn-group vertical">
                        <button className={`opt-btn ${betDetails==='dozen1'?'active':''}`} onClick={()=>setBetDetails('dozen1')}>1ª Dúzia (1-12)</button>
                        <button className={`opt-btn ${betDetails==='dozen2'?'active':''}`} onClick={()=>setBetDetails('dozen2')}>2ª Dúzia (13-24)</button>
                        <button className={`opt-btn ${betDetails==='dozen3'?'active':''}`} onClick={()=>setBetDetails('dozen3')}>3ª Dúzia (25-36)</button>
                    </div>
                )}
            </div>

            <div className="bet-amount">
                <span className="currency">$</span>
                <input 
                    type="number" 
                    placeholder="Valor" 
                    onChange={(e) => setBetAmount(parseInt(e.target.value))}
                    disabled={isSpinning}
                />
            </div>

            <button className="spin-button" onClick={placeBet} disabled={isSpinning || betAmount <= 0}>
                {isSpinning ? 'GIRANDO...' : 'GIRAR ROLETA'}
            </button>
        </div>
      </section>

      {/* --- MEIO: ROLETA (ESTRUTURA ORIGINAL RESTAURADA) --- */}
      <section className="col-center">
         <div className="wheel-wrapper">
             <div className="pointer">▼</div>
             
             {/* Note a estrutura: Restaurada para o padrão que você enviou primeiro */}
             <div className="wheel" style={{ transform: `rotate(${rotation}deg)` }}>
                {numbers2.map((item, index) => (
                    <div
                        key={item.number}
                        className="wheel-segment"
                        style={{
                            transform: `rotate(${(360 / numbers2.length) * index}deg)`,
                            backgroundColor: item.color === 'black' ? '#171717' : (item.color === 'red' ? '#dc2626' : '#16a34a'),
                        }}
                    >
                        {/* A classe wheel-number garante que o número apareça na ponta */}
                        <span className="wheel-number">
                            {item.number}
                        </span>
                    </div>
                ))}
                {/* O centro apenas decorativo, sem atrapalhar os números */}
                <div className="wheel-center-decoration"></div>
             </div>
         </div>

         <div className="result-badge">
             {selectedNumber !== null && !isSpinning ? (
                 <div className="result-content">
                    <span className="res-label">RESULTADO</span>
                    <span className={`res-number ${numbers2.find(n => n.number === selectedNumber)?.color}`}>
                        {selectedNumber}
                    </span>
                 </div>
             ) : (
                <span className="status-text">Faça sua aposta</span>
             )}
         </div>
      </section>

      {/* --- DIREITA: INFO --- */}
      <section className="col-right">
          <div className="panel chart-panel">
              <h4>Histórico</h4>
              <div className="chart-container">
                  <Line data={chartData} options={chartOptions} />
              </div>
          </div>

          <div className="panel rules-panel">
              <h4>Regras</h4>
              <ul>
                  <li><span>Número Exato</span><strong className="gold">35x</strong></li>
                  <li><span>Dúzias</span><strong>3x</strong></li>
                  <li><span>Cor / Par / Alto</span><strong>2x</strong></li>
              </ul>
              <div className="info-note">
                  O Zero (0) é verde e a casa vence nas apostas de 2x
              </div>
          </div>
      </section>
    </div>
  );
};

export default RouletteWheel;