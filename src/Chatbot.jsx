import React, { useState, useEffect, useRef } from 'react';
import { EVENTO_ABRIR_CHAT } from './components/sitio/BotonFlotante';
import { urlWhatsappVentas } from './content/home';
import './chatbot.css';

const WEBHOOK_URL = 'https://159.65.111.84.sslip.io/webhook/asidesimple-chat';

// Chat con el agente real (n8n). Se abre desde el botón flotante.
const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: '¡Hola! Soy el agente de asídesimple. ¿En qué te puedo ayudar?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState('');

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // ID temporal de la conversación, para que n8n recuerde el contexto.
  useEffect(() => {
    let currentSession = sessionStorage.getItem('asidesimple_session');
    if (!currentSession) {
      currentSession = 'guest_' + Math.random().toString(36).substring(2, 10);
      sessionStorage.setItem('asidesimple_session', currentSession);
    }
    setSessionId(currentSession);
  }, []);

  useEffect(() => {
    const abrir = () => setIsOpen(true);
    window.addEventListener(EVENTO_ABRIR_CHAT, abrir);
    return () => window.removeEventListener(EVENTO_ABRIR_CHAT, abrir);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    inputRef.current?.focus();
    const escape = (e) => e.key === 'Escape' && setIsOpen(false);
    window.addEventListener('keydown', escape);
    return () => window.removeEventListener('keydown', escape);
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userText = input;
    setMessages(prev => [...prev, { sender: 'user', text: userText }]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ sessionId, message: userText }),
      });
      if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);

      const data = await response.json();
      // n8n responde [ { "output": "texto" } ] o { "output": "texto" }.
      let botResponseText = 'Recibí tu mensaje, pero no pude leer la respuesta. Intenta de nuevo.';
      if (Array.isArray(data) && data.length > 0 && data[0].output) {
        botResponseText = data[0].output;
      } else if (data.output) {
        botResponseText = data.output;
      }
      setMessages(prev => [...prev, { sender: 'bot', text: botResponseText }]);
    } catch (error) {
      console.error('Error al hablar con el agente:', error);
      setMessages(prev => [...prev, { sender: 'bot', text: 'No pude conectarme con el bot. Intenta de nuevo o escríbenos por WhatsApp.', error: true }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <section className="chat" role="dialog" aria-label="Chat con el agente de asídesimple">
      <header className="chat-cabecera">
        <span className="chat-avatar" aria-hidden="true">a</span>
        <span>
          <strong>Agente de asídesimple</strong>
          <small>Bot de prueba, contesta solo</small>
        </span>
        <button type="button" className="chat-cerrar" onClick={() => setIsOpen(false)} aria-label="Cerrar chat">×</button>
      </header>

      <div className="chat-mensajes" aria-live="polite">
        {messages.map((msg, index) => (
          <div key={index} className={`chat-msg chat-msg-${msg.sender}`}>
            {msg.text}
            {msg.error && (
              <a className="enlace" href={urlWhatsappVentas()} target="_blank" rel="noopener noreferrer"> Abrir WhatsApp</a>
            )}
          </div>
        ))}
        {isLoading && <div className="chat-msg chat-msg-bot chat-escribiendo">Escribiendo…</div>}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={sendMessage} className="chat-entrada">
        <label htmlFor="chat-texto" className="sr-solo">Tu mensaje</label>
        <input
          id="chat-texto"
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Escribe tu duda"
          disabled={isLoading}
          autoComplete="off"
        />
        <button type="submit" className="btn-primary" disabled={isLoading || !input.trim()}>Enviar</button>
      </form>
    </section>
  );
};

export default Chatbot;
