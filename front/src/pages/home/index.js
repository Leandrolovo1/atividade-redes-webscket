import { useNavigate } from 'react-router';
import { useState, useEffect } from 'react';
import { Socket } from '../../api/client';
import './style.css';
import { useLocation } from 'react-router';

export default function Login() {
    const [msg, setMsg] = useState("");
    const [itens, setItens] = useState([]);
    const location = useLocation();
    const { nome } = location.state || {};
    const [salaAtual, setSalaAtual] = useState("");
    const navigate = useNavigate();

    function adicionarItem(msg) {
        setItens(prev => [...prev, msg]);
    }

    function enviarMsg() {
        if (!msg.trim()) return alert("Digite uma mensagem antes de enviar!");
        const msgObj = { nome, texto: msg, sala: salaAtual };
        Socket.emit('mensagem', msgObj);
        setMsg('');
    }

    useEffect(() => {
        Socket.on('mensagem', (msg) => {
            console.log("Mensagem recebida:", msg);
            adicionarItem(msg);
        });

        Socket.on('disconnect', () => {
            console.log('Desconectado do servidor');
            alert('Conexão perdida. Retornando para o login.');
            navigate('/');
        });

        return () => {
            Socket.off('mensagem');
            Socket.off('disconnect');
        };
    }, [navigate]);

    function entrarSala(nomeSala) {
        if (salaAtual === nomeSala) return;
        const confirmar = window.confirm(`Entrar em ${nomeSala}?`);
        if (!confirmar) return;
        setSalaAtual(nomeSala);
        Socket.emit('entrarSala', nomeSala);
        setItens([]);
    }

    function sairDoChat() {
        const confirmar = window.confirm("Deseja se desconectar?");
        if (!confirmar) return;
        Socket.disconnect();
        navigate('/');
    }

    return (
        <div className='tela'>
            <div className='painel'>
                {["Jogos", "Musicas", "Programação", "Filmes", "Esportes", "Culinária", "Politica"].map((nomeSala, i) => (
                    <div
                        key={i}
                        className={`conversa ${salaAtual === nomeSala ? "ativa" : ""}`}
                        onClick={() => entrarSala(nomeSala)}
                    >
                        {nomeSala}
                        
                    </div>
                ))}
                <button className="button sair" onClick={sairDoChat}>
                    Sair
                </button>
            </div>
            <div className="chat">
                {salaAtual ? (
                    
                    <>
                        <div className="mensagens-container">
                            <ul className="mensagens">
                                {itens.map((item, index) => (
                                    <li key={index} className={item.nome === nome ? "msg-propria" : ""}>
                                        <div className="username">{item.nome}</div>
                                        <div>{item.texto}</div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="input-painel">
                            <input
                                className="input"
                                value={msg}
                                onChange={(e) => setMsg(e.target.value)}
                                placeholder="Digite sua mensagem"
                                onKeyDown={(e) => e.key === 'Enter' && enviarMsg()}
                            />
                            <div className="button enviar" onClick={enviarMsg}>Enviar</div>
                        </div>
                    </>
                ) : (
                    <div className="aviso-card">
                        <p>Escolha uma sala para começar!</p>
                    </div>
                )}
            </div>

        </div>
    );
}
