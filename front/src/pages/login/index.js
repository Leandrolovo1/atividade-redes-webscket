import { useNavigate } from 'react-router';
import { useState, useEffect } from 'react';
import { Client } from '../../api/client'
import { Socket } from '../../api/client'
import './style.css'

export default function Login() {
    const [nome, setNome] = useState('');
    const navigate = useNavigate();

    function enviarDados() {
        const user = { nome }
        console.log('Enviando:', user)

        Client.post('/login', user)
            .then(res => {
                console.log('Servidor respondeu:', res.data)
                Socket.connect()
                navigate("/home", { state: { nome } })
            })
            .catch(error => {
                console.error('Erro fatal:', error)
            })
            .finally(() => {
                console.log('Requisição finalizada')
            })
    }

    useEffect(() => {
        Socket.on('connect', () => {
            console.log('Usuário conectado:', Socket.id);
        });

        return () => {
            Socket.off('connect');
        };
    }, []);

    return (
        <div className='tela-login'> 
            <div className='login'>
                <h1 className='header-login'>DISCORZAP</h1>
                <input
                    className='input-login'
                    placeholder='Digite seu nome'
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                />
                <div className='button-login' onClick={enviarDados}>
                    Entrar
                </div>
            </div>
        </div>
    );
}
