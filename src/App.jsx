import React, { useState, useEffect, useRef } from 'react';

function App() {
  // App States
  const [isPlaying, setIsPlaying] = useState(false);
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [noBtnStyle, setNoBtnStyle] = useState({});
  const [isDodging, setIsDodging] = useState(false);
  const [forgiven, setForgiven] = useState(false);
  const [loverName, setLoverName] = useState('Yuvashree');
  const [loverMessage, setLoverMessage] = useState('');
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dbStatus, setDbStatus] = useState('Checking database status...');
  const [typewriterText, setTypewriterText] = useState('');
  const [hasEntered, setHasEntered] = useState(false);
  const [butterflies, setButterflies] = useState([]);
  
  // Audio Ref
  const audioRef = useRef(null);
  
  // Custom Promises Checklist
  const [promises, setPromises] = useState([
    { id: 1, text: "I promise you I will not lie to you", checked: true },
    { id: 2, text: "I promise you I will not show teeth to anyone", checked: true },
    { id: 3, text: "I promise you I will not close to any girls except you", checked: true },
    { id: 4, text: "I promise you and I am promisly I didn't have anyone in my mind and heart, you were the only you", checked: true },
    { id: 5, text: "I promising you I will maintain 10 meter distance between all girls", checked: true },
    { id: 6, text: "I am promising you I will love you only and loving you my cela kutti", checked: true }
  ]);

  // Backend API URL (Vercel deployment)
  const API_URL = 'https://sorrykutti2.vercel.app/api';

  // Typewriter effect phrases
  const phrases = [
    "I know I made a mistake...",
    "I'm sorry for hurting your feelings...",
    "You mean the world to me.",
    "Please give me a chance to make it up to you...",
    "Every second without you feels like an eternity. 🥺"
  ];
  
  useEffect(() => {
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let timer;

    const tick = () => {
      const currentPhrase = phrases[phraseIndex];
      if (isDeleting) {
        setTypewriterText(currentPhrase.substring(0, charIndex - 1));
        charIndex--;
      } else {
        setTypewriterText(currentPhrase.substring(0, charIndex + 1));
        charIndex++;
      }

      let speed = isDeleting ? 30 : 60;

      if (!isDeleting && charIndex === currentPhrase.length) {
        speed = 2000; // pause at full phrase
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        speed = 500; // pause before typing next
      }

      timer = setTimeout(tick, speed);
    };

    tick();
    return () => clearTimeout(timer);
  }, []);

  // Fetch Database status and response history
  const fetchResponses = async () => {
    try {
      // Check backend status
      const statusRes = await fetch(`${API_URL}/status`);
      if (statusRes.ok) {
        const statusData = await statusRes.json();
        setDbStatus(`Connected (${statusData.database})`);
      }

      const res = await fetch(`${API_URL}/responses`);
      if (res.ok) {
        const data = await res.json();
        setResponses(data);
      } else {
        throw new Error('Could not fetch responses');
      }
    } catch (err) {
      console.warn('Backend API offline. Using local browser history fallback.');
      setDbStatus('Offline (Using browser LocalStorage)');
      // Fallback: Read from LocalStorage
      const localData = localStorage.getItem('sorry_responses');
      if (localData) {
        setResponses(JSON.parse(localData));
      }
    }
  };

  useEffect(() => {
    fetchResponses();
  }, []);

  // Music toggle handler
  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play().catch(err => console.log("Audio play deferred until user interaction."));
    }
    setIsPlaying(!isPlaying);
  };

  // Dodging "No" button logic
  const dodgeButton = () => {
    setIsDodging(true);
    // Generate random coordinates between 10% and 80% to keep button visible and inside container
    const randomX = Math.floor(Math.random() * 70) + 10;
    const randomY = Math.floor(Math.random() * 70) + 10;
    setNoBtnStyle({
      position: 'absolute',
      left: `${randomX}%`,
      top: `${randomY}%`,
      transition: 'all 0.15s ease-out'
    });
  };

  // Handle Forgiveness Submission
  const handleForgive = () => {
    setForgiven(true);
    // Trigger confetti effect if we had a library, otherwise we use beautiful CSS heart animations
  };

  // Submit letter/response
  const handleSubmitMessage = async (e) => {
    e.preventDefault();
    if (!loverMessage.trim()) return;

    setLoading(true);
    const newResponse = {
      name: loverName.trim() || 'My Love 💖',
      message: loverMessage,
      decision: 'yes'
    };

    try {
      const res = await fetch(`${API_URL}/responses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newResponse)
      });

      if (res.ok) {
        const data = await res.json();
        // Clear message
        setLoverMessage('');
        // Refresh responses list
        fetchResponses();
      } else {
        throw new Error('API request failed');
      }
    } catch (err) {
      console.warn('API error saving message. Storing in browser LocalStorage instead.');
      // Local fallback
      const savedResponses = localStorage.getItem('sorry_responses') 
        ? JSON.parse(localStorage.getItem('sorry_responses')) 
        : [];
      
      const responseWithTime = {
        ...newResponse,
        timestamp: new Date().toISOString()
      };
      
      const updated = [responseWithTime, ...savedResponses];
      localStorage.setItem('sorry_responses', JSON.stringify(updated));
      setResponses(updated);
      setLoverMessage('');
    } finally {
      setLoading(false);
    }
  };

  // Toggle promise checkboxes
  const handlePromiseCheck = (id) => {
    setPromises(promises.map(p => p.id === id ? { ...p, checked: !p.checked } : p));
  };

  // Generate floating heart elements
  const [heartParticles, setHeartParticles] = useState([]);
  useEffect(() => {
    // Violet and Blue colors
    const colors = ['#8338ec', '#3a86ff', '#a29bfe', '#74b9ff', '#c77dff', '#00bbf9'];
    // Spawn 22 random hearts
    const hearts = Array.from({ length: 22 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 8}s`,
      duration: `${6 + Math.random() * 5}s`,
      scale: 0.5 + Math.random() * 0.8,
      color: colors[Math.floor(Math.random() * colors.length)]
    }));
    setHeartParticles(hearts);
  }, []);

  const handleEnter = () => {
    setHasEntered(true);
    setIsPlaying(true);
    if (audioRef.current) {
      audioRef.current.play().catch(err => console.log("Audio play deferred:", err));
    }
  };

  const handleEnvelopeClick = () => {
    if (!isEnvelopeOpen) {
      setIsEnvelopeOpen(true);
      
      const newButterflies = Array.from({ length: 32 }).map((_, i) => {
        const angle = (Math.random() * 360) * (Math.PI / 180);
        // Expanse outward
        const distance = 90 + Math.random() * 110;
        const startX = Math.cos(angle) * distance;
        const startY = Math.sin(angle) * distance - 30;
        
        // Rise high and drift
        const endX = startX + (Math.random() * 400 - 200);
        const endY = startY - (600 + Math.random() * 400);
        
        // Emoji symbols representing butterflies and magical aura
        const emojis = ['🦋', '🦋', '🦋', '🌸', '💫', '💖'];
        const emoji = emojis[Math.floor(Math.random() * emojis.length)];
        
        return {
          id: i,
          left: '50%',
          top: '55%',
          startX: `${startX}px`,
          startY: `${startY}px`,
          endX: `${endX}px`,
          endY: `${endY}px`,
          rot1: `${Math.random() * 60 - 30}deg`,
          rot2: `${Math.random() * 360 - 180}deg`,
          delay: `${Math.random() * 0.3}s`,
          duration: `${4 + Math.random() * 2}s`,
          emoji
        };
      });
      setButterflies(newButterflies);
    }
  };

  return (
    <>
      {!hasEntered && (
        <div className="enter-overlay">
          <div className="enter-card">
            <h2 className="enter-title">A Message for Yuvashree 💖</h2>
            <p className="enter-subtitle">Click below to open this with love and music...</p>
            <button className="enter-btn" onClick={handleEnter}>
              Open with Love 💌
            </button>
          </div>
        </div>
      )}
      <div className="app-container">
      {/* Background Hearts */}
      <div className="hearts-container">
        {heartParticles.map(heart => (
          <div 
            key={heart.id} 
            className="floating-heart"
            style={{
              left: heart.left,
              animationDelay: heart.delay,
              animationDuration: heart.duration,
              transform: `rotate(-45deg) scale(${heart.scale})`,
              '--heart-color': heart.color
            }}
          />
        ))}
      </div>

      {/* Flying Butterflies Container */}
      <div className="butterfly-container">
        {butterflies.map(b => (
          <div 
            key={b.id} 
            className="flying-butterfly"
            style={{
              left: b.left,
              top: b.top,
              '--startX': b.startX,
              '--startY': b.startY,
              '--endX': b.endX,
              '--endY': b.endY,
              '--rot1': b.rot1,
              '--rot2': b.rot2,
              animationDelay: b.delay,
              animationDuration: b.duration
            }}
          >
            {b.emoji}
          </div>
        ))}
      </div>

      {/* Background Audio */}
      <audio 
        ref={audioRef} 
        src="/song1.mp3" 
        loop 
      />

      {/* Music Widget */}
      <div className="music-widget">
        <button className="music-btn" onClick={toggleMusic} aria-label="Toggle Music">
          {isPlaying ? '⏸️' : '▶️'}
        </button>
        <span className="music-title">Sweet Melody</span>
        <div className="music-waves">
          <div className={`music-bar ${isPlaying ? 'active' : ''}`} />
          <div className={`music-bar ${isPlaying ? 'active' : ''}`} />
          <div className={`music-bar ${isPlaying ? 'active' : ''}`} />
          <div className={`music-bar ${isPlaying ? 'active' : ''}`} />
        </div>
      </div>

      {/* Header Section */}
      <header className="header-section">
        <h1 className="header-title">For You, My Sweetheart <span className="footer-heart">💖</span></h1>
        <p className="header-subtitle">
          <span className="typewriter-text">{typewriterText}</span>
        </p>

        {/* Pulsating Centerpiece Name Heart */}
        <div className="pulsating-heart-wrapper">
          <svg viewBox="0 0 100 100" width="180" height="180" className="pulsating-name-heart">
            <defs>
              <linearGradient id="heartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff4d6d" />
                <stop offset="100%" stopColor="#ff758f" />
              </linearGradient>
            </defs>
            <path 
              d="M 50 25 C 35 5, 0 15, 0 50 C 0 80, 50 100, 50 100 C 50 100, 100 80, 100 50 C 100 15, 65 5, 50 25 Z" 
              fill="url(#heartGrad)"
            />
            <text 
              x="50" 
              y="56" 
              textAnchor="middle" 
              fill="white" 
              fontSize="14" 
              fontFamily="'Great Vibes', cursive" 
            >
              Yuvashree 💖
            </text>
          </svg>
        </div>
      </header>

      {/* Polaroid Gallery using photos in public folder */}
      <section className="gallery-section">
        <h2 className="section-title">Our Happy Memories</h2>
        <p className="section-subtitle">A reminder of the beautiful moments we shared together...</p>
        <div className="polaroid-grid">
          <div className="polaroid-card">
            <div className="polaroid-image-wrapper">
              <img src="/IMG-20260601-WA0001.jpg" alt="Memory One" className="polaroid-image" />
            </div>
            <p className="polaroid-caption">Your Beautiful Smile ✨</p>
          </div>

          <div className="polaroid-card">
            <div className="polaroid-image-wrapper">
              <img src="/IMG-20260602-WA0029.jpg" alt="Memory Two" className="polaroid-image" />
            </div>
            <p className="polaroid-caption">A Special Moment 💑</p>
          </div>

          <div className="polaroid-card">
            <div className="polaroid-image-wrapper">
              <img src="/IMG-20260608-WA0002.jpg" alt="Memory Three" className="polaroid-image" />
            </div>
            <p className="polaroid-caption">Thinking of You 🌸</p>
          </div>
        </div>
      </section>

      {/* Love Letter Section */}
      <section className="letter-section">
        <h2 className="section-title">A Letter From My Heart</h2>
        <p className="section-subtitle">Click the sticker to open the envelope and read...</p>
        
        <div className={`envelope-container ${isEnvelopeOpen ? 'open' : ''}`} onClick={handleEnvelopeClick}>
          <div className="envelope-flap" />
          <div className="envelope-right-flap" />
          <div className="heart-sticker">💖</div>
          
          <div className="letter-paper">
            <h3 className="letter-title">My Dearest Love,</h3>
            <p className="letter-content">
              I am writing this because words sometimes fail me in person, but my heart is overflowing with love and regret. I am truly sorry for what happened.

              My intentions are never to hurt you. Seeing you sad breaks my heart, especially knowing that I was the reason. You deserve all the happiness in the world, and I promise to be a better partner for you.
              
              I cherish our laughs, our talks, and every small detail about us. Please read my promises below, and know that I mean every word.
            </p>
            
            <div className="promises-section">
              <h4 style={{ margin: '0 0 15px 0', fontSize: '1rem', color: 'var(--primary-dark-pink)' }}>My Promises to You:</h4>
              {promises.map(p => (
                <div key={p.id} className="promise-item">
                  <input 
                    type="checkbox" 
                    className="promise-checkbox" 
                    checked={p.checked} 
                    onChange={() => handlePromiseCheck(p.id)} 
                  />
                  <span>{p.text}</span>
                </div>
              ))}
            </div>

            <p className="letter-content" style={{ marginTop: '20px' }}>
              I hope we can talk soon, laugh together, and look back at this as a small bump in our long road together.
            </p>
            <p className="letter-signoff">
              Yours and only yours,<br />
              Forever 💖
            </p>
          </div>
        </div>
        {!isEnvelopeOpen && <p className="envelope-prompt">Click to open 📩</p>}
      </section>

      {/* Forgiveness Decision Section */}
      <section className="question-section">
        {!forgiven ? (
          <>
            <h2 className="question-title">Do You Forgive Me? 🥺</h2>
            <p className="question-desc">Please say yes! I promise to make it up to you...</p>
            <div className="btn-container">
              <button className="btn-yes" onClick={handleForgive}>
                Yes, I Forgive You! ❤️
              </button>
              <button 
                className={`btn-no ${isDodging ? 'btn-no-dodging' : ''}`} 
                style={noBtnStyle}
                onMouseEnter={dodgeButton}
                onTouchStart={dodgeButton}
                onClick={dodgeButton}
              >
                No 💔
              </button>
            </div>
          </>
        ) : (
          <div className="success-card">
            <div className="success-emoji">🎉💖🥳</div>
            <h2 className="success-title">Thank You, My Love!</h2>
            <p className="question-desc" style={{ marginBottom: '25px' }}>
              You have made me the happiest person alive! I promise to never let you down. Leave me a sweet note or write down your rules for me below:
            </p>
            
            {/* message form */}
            <form onSubmit={handleSubmitMessage} className="message-form-container">
              <div>
                <label className="form-label" htmlFor="lover-name">Your Name:</label>
                <input 
                  id="lover-name"
                  type="text" 
                  className="form-input" 
                  placeholder="Enter your beautiful name..." 
                  value={loverName}
                  onChange={(e) => setLoverName(e.target.value)}
                />
              </div>
              <div>
                <label className="form-label" htmlFor="lover-msg">Message or Rules:</label>
                <textarea 
                  id="lover-msg"
                  className="form-textarea" 
                  placeholder="Write a sweet message, rules, or a date suggestion..."
                  value={loverMessage}
                  onChange={(e) => setLoverMessage(e.target.value)}
                  required
                />
              </div>
              <button 
                type="submit" 
                className="btn-submit" 
                disabled={loading || !loverMessage.trim()}
              >
                {loading ? 'Sending Love...' : 'Send Message 💌'}
              </button>
            </form>
          </div>
        )}
      </section>

      {/* Message Board Section */}
      <section className="board-section">
        <h2 className="board-title">Your Messages & Notes</h2>
        <div style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginBottom: '15px' }}>
          Server Database Status: <span style={{ fontWeight: 600 }}>{dbStatus}</span>
        </div>
        <div className="board-list">
          {responses.length === 0 ? (
            <div className="board-card" style={{ textAlign: 'center', color: 'var(--text-light)' }}>
              No messages left yet. When you write a note, it will appear here!
            </div>
          ) : (
            responses.map((resp, idx) => (
              <div key={resp._id || idx} className="board-card">
                <div className="board-meta">
                  <span className="board-name">{resp.name}</span>
                  <span>{new Date(resp.timestamp).toLocaleDateString()}</span>
                </div>
                <div className="board-text">{resp.message}</div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="footer-section">
        Made with a lot of <span className="footer-heart">❤️</span> and regrets. Please smile today!
      </footer>
    </div>
    </>
  );
}

export default App;
