import React, { useState } from 'react';
import './Login.css';

const Login = ({ onLogin }) => {
    const [isRegistering, setIsRegistering] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        // Simulação de login - Aceita qualquer coisa por enquanto
        if (email && password) {
            onLogin(name || email.split('@')[0]);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-logo">🎲 Cassino Royale</div>
                <form onSubmit={handleSubmit}>
                    {isRegistering && (
                        <div className="form-group">
                            <label>Nome do Jogador</label>
                            <input 
                                type="text" 
                                placeholder="Como quer ser chamado?" 
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>
                    )}
                    <div className="form-group">
                        <label>E-mail</label>
                        <input 
                            type="email" 
                            placeholder="seu@email.com" 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required 
                        />
                    </div>
                    <div className="form-group">
                        <label>Senha</label>
                        <input 
                            type="password" 
                            placeholder="******" 
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required 
                        />
                    </div>
                    <button type="submit" className="btn-login">
                        {isRegistering ? 'Criar Conta' : 'Entrar na Mesa'}
                    </button>
                </form>
                <p className="toggle-text">
                    {isRegistering ? 'Já tem conta? ' : 'Primeira vez aqui? '}
                    <span onClick={() => setIsRegistering(!isRegistering)}>
                        {isRegistering ? 'Fazer Login' : 'Cadastre-se'}
                    </span>
                </p>
            </div>
        </div>
    );
};

export default Login;