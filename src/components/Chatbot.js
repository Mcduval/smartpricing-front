import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { text: "Bonjour ! Je suis l'assistant SmartPricing. Comment puis-je vous aider ?", isBot: true }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const location = useLocation();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen, isTyping]);

  // Masquer le chatbot sur les pages conducteur pour la démo (optionnel)
  if (location.pathname.startsWith('/driver')) return null;

  // Base de connaissances simple (Cerveau du bot)
  const knowledgeBase = [
    { 
      keywords: ['bonjour', 'salut', 'hello', 'hi', 'coucou', 'yo'], 
      response: [
        "Bonjour ! Ravi de vous voir. Comment puis-je vous aider ?",
        "Salut ! Je suis l'assistant SmartPricing. Que puis-je faire pour vous ?",
        "Hello ! Prêt pour une nouvelle course ?"
      ]
    },
    { 
      keywords: ['prix', 'tarif', 'coût', 'combien', 'payer', 'argent', 'cher'], 
      response: [
        "Le prix est calculé intelligemment en fonction de la distance, du trafic et de la demande (SmartPricing).",
        "Notre algorithme assure un prix juste pour vous et le chauffeur, basé sur le trajet réel.",
        "Pas de surprise ! Le prix est estimé avant la commande et ajusté selon la zone."
      ]
    },
    { 
      keywords: ['chauffeur', 'conducteur', 'retard', 'arrive', 'temps', 'attente'], 
      response: [
        "Vous pouvez suivre votre chauffeur en temps réel sur la carte. S'il est en retard, n'hésitez pas à l'appeler.",
        "Votre chauffeur est en route. Vérifiez sa position sur la carte pour une estimation précise.",
        "Un peu de patience, la circulation à Douala peut être capricieuse ! Vous pouvez contacter le chauffeur via l'app."
      ]
    },
    { 
      keywords: ['annuler', 'annulation', 'supprimer', 'changer'], 
      response: [
        "Vous pouvez annuler une course depuis l'écran de suivi. Attention, des frais peuvent s'appliquer si le chauffeur est déjà là.",
        "Besoin d'annuler ? C'est possible via le bouton rouge dans le suivi. Essayez de le faire rapidement pour éviter les frais."
      ]
    },
    { 
      keywords: ['paiement', 'payer', 'momo', 'orange', 'mtn', 'cash', 'espèce'], 
      response: [
        "Nous acceptons les espèces, MTN Mobile Money et Orange Money.",
        "Payez comme vous voulez : Cash ou Mobile Money (Momo/OM).",
        "Le paiement est sécurisé et flexible. Choisissez votre méthode préférée à la fin de la course."
      ]
    },
    { 
      keywords: ['sécurité', 'danger', 'sos', 'urgence', 'police', 'peur'], 
      response: [
        "Votre sécurité est notre priorité. Utilisez le bouton SOS en cas de danger pour alerter vos proches et les autorités.",
        "En cas de souci, le bouton SOS est là pour vous. Nous suivons toutes les courses en temps réel.",
        "Voyagez serein. En cas d'urgence, activez le mode SOS immédiatement."
      ]
    },
    { 
      keywords: ['merci', 'top', 'super', 'cool', 'génial', 'bien'], 
      response: [
        "Je vous en prie ! N'hésitez pas si vous avez d'autres questions. Bon voyage !",
        "Merci à vous ! SmartPricing est là pour vous simplifier la vie.",
        "Ravi d'avoir pu aider ! À bientôt sur la route."
      ]
    },
    {
      keywords: ['ca va', 'ça va', 'forme', 'comment vas-tu'],
      response: [
        "Je suis une IA, donc toujours en pleine forme ! Et vous ?",
        "Tout roule pour moi ! Prêt à vous aider à trouver un transport.",
        "Ça va super ! J'espère que vous passez une bonne journée."
      ]
    }
  ];

  const findResponse = (text) => {
    const lowerText = text.toLowerCase();
    const match = knowledgeBase.find(item => 
      item.keywords.some(keyword => lowerText.includes(keyword))
    );
    
    if (match) {
      // Si plusieurs réponses sont disponibles, en choisir une au hasard
      if (Array.isArray(match.response)) {
        return match.response[Math.floor(Math.random() * match.response.length)];
      }
      return match.response;
    }

    // Réponses par défaut diversifiées
    const defaultResponses = [
      "Je ne suis pas sûr de comprendre. Pouvez-vous reformuler ou choisir une option ci-dessous ?",
      "Désolé, je n'ai pas saisi. Essayez des mots clés comme 'prix', 'chauffeur' ou 'paiement'.",
      "Je suis encore en apprentissage. Pourriez-vous poser votre question différemment ?"
    ];
    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userText = inputValue;
    setInputValue("");
    
    // Ajouter le message utilisateur
    setMessages(prev => [...prev, { text: userText, isBot: false }]);
    setIsTyping(true);

    // Simuler un délai de réflexion "intelligent"
    setTimeout(() => {
      const botResponse = findResponse(userText);
      setMessages(prev => [...prev, { text: botResponse, isBot: true }]);
      setIsTyping(false);
    }, 1000);
  };

  const handleOptionClick = (option) => {
    // Ajouter le message de l'utilisateur
    setMessages(prev => [...prev, { text: option.label, isBot: false }]);
    setIsTyping(true);

    // Simuler un délai de réponse
    setTimeout(() => {
      setMessages(prev => [...prev, { text: option.answer, isBot: true }]);
      setIsTyping(false);
    }, 1000);
  };

  const options = [
    { 
      label: "💰 Comment est calculé le prix ?", 
      answer: "Notre algorithme 'SmartPricing' combine la distance, le trafic en temps réel et la demande (zones de chaleur) pour garantir un prix équitable aux deux parties." 
    },
    { 
      label: "🆘 Urgence / Sécurité", 
      answer: "En cas d'urgence, appuyez sur le bouton SOS dans le suivi de course. Nous partageons votre position avec vos contacts de confiance et les autorités." 
    },
    { 
      label: "📍 Mon chauffeur ne bouge pas", 
      answer: "Il est possible qu'il soit coincé dans les embouteillages. Vous pouvez l'appeler directement via le bouton 'Contacter' sur l'écran de suivi." 
    },
    { 
      label: "💳 Paiement Mobile Money", 
      answer: "Nous acceptons MTN Mobile Money et Orange Money. Le paiement est sécurisé et se fait à la fin de la course." 
    }
  ];

  return (
    <div className="chatbot-container">
      {/* Fenêtre de chat */}
      {isOpen && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div className="chatbot-avatar">🤖</div>
              <span style={{ fontWeight: '600' }}>Assistant Smart</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="chatbot-close">×</button>
          </div>
          
          <div className="chatbot-messages">
            {messages.map((msg, index) => (
              <div key={index} className={`message ${msg.isBot ? 'bot' : 'user'}`}>
                {msg.text}
              </div>
            ))}
            {isTyping && (
              <div className="message bot typing-indicator">
                <span>.</span><span>.</span><span>.</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chatbot-options">
            {options.map((opt, index) => (
              <button 
                key={index} 
                className="chatbot-option-btn"
                onClick={() => handleOptionClick(opt)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Zone de saisie */}
          <form className="chatbot-input-area" onSubmit={handleSend}>
            <input
              type="text"
              className="chatbot-input"
              placeholder="Posez une question..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
            <button type="submit" className="chatbot-send-btn">➤</button>
          </form>
        </div>
      )}

      {/* Bouton flottant */}
      <button 
        className="chatbot-toggle"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? '▼' : '💬'}
      </button>
    </div>
  );
};

export default Chatbot;