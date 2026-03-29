import React, { useRef, useState, useEffect } from 'react';
import { motion, useMotionValue, animate, useTransform } from 'framer-motion';
import { Star, ChevronDown } from 'lucide-react';

const InstagramIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
  </svg>
);

const WhatsAppIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
  </svg>
);
import './App.css';

const FRAME_COUNT = 240;

function App() {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  
  const [images, setImages] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);

  // Automated Timeline value instead of Scroll
  const frameIndex = useMotionValue(0);

  // Preload images
  useEffect(() => {
    let isMounted = true;
    const preloadImages = async () => {
      const loadedImages = [];
      let loadedCount = 0;
      
      for (let i = 1; i <= FRAME_COUNT; i++) {
        const img = new Image();
        const frameNum = i.toString().padStart(3, '0');
        img.src = `/images/herosection/ezgif-frame-${frameNum}.png`;
        img.onload = () => {
          if (!isMounted) return;
          loadedCount++;
          setLoadingProgress(Math.floor((loadedCount / FRAME_COUNT) * 100));
          
          if (loadedCount === FRAME_COUNT) {
            setLoaded(true);
            setTimeout(() => {
               if (canvasRef.current && loadedImages[0]) {
                 canvasRef.current.width = loadedImages[0].width;
                 canvasRef.current.height = loadedImages[0].height;
                 const ctx = canvasRef.current.getContext('2d');
                 ctx.drawImage(loadedImages[0], 0, 0, canvasRef.current.width, canvasRef.current.height);
               }
            }, 100);
          }
        };
        loadedImages.push(img);
      }
      if (isMounted) setImages(loadedImages);
    };
    preloadImages();
    return () => { isMounted = false; };
  }, []);

  // Run animation automatically when loaded
  useEffect(() => {
    if (loaded && images.length > 0) {
      // Animate frameIndex from 0 to 239 over 8 seconds, looping infinitely
      const controls = animate(frameIndex, FRAME_COUNT - 1, {
        duration: 8,
        ease: "linear",
        repeat: Infinity,
        repeatType: "loop"
      });

      // Draw to canvas whenever the frame changes
      const unsubscribe = frameIndex.on("change", (latest) => {
        const index = Math.min(FRAME_COUNT - 1, Math.max(0, Math.floor(latest)));
        const img = images[index];
        if (img && canvasRef.current) {
          const ctx = canvasRef.current.getContext('2d');
          ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          ctx.drawImage(img, 0, 0, canvasRef.current.width, canvasRef.current.height);
        }
      });

      return () => {
        controls.stop();
        unsubscribe();
      };
    }
  }, [loaded, images, frameIndex]);

  // Fade logic mapped directly to the frame data (0 to 240)
  // Overlay 1: Starts appearing at frame 10, fully visible 30-70, disappears by 90
  const text1Opacity = useTransform(frameIndex, [10, 30, 70, 90], [0, 1, 1, 0]);
  const text1Y = useTransform(frameIndex, [10, 30], [50, 0]);

  // Overlay 2: Frames 90 to 170
  const text2Opacity = useTransform(frameIndex, [90, 110, 150, 170], [0, 1, 1, 0]);
  const text2Y = useTransform(frameIndex, [90, 110], [50, 0]);

  // Overlay 3: Frames 170 to 240
  const text3Opacity = useTransform(frameIndex, [170, 190, 220, 240], [0, 1, 1, 0]);
  const text3Y = useTransform(frameIndex, [170, 190], [50, 0]);

  return (
    <div className="app-container" ref={containerRef}>
      {/* Sticky Premium Header */}
      <motion.header 
        className="site-header"
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.5 }}
      >
        <div className="logo-container">
          <img src="/images/header/image.png" alt="Sana P Face" className="header-avatar" />
          <div className="logo">SANA P</div>
        </div>
      </motion.header>

      {/* Hero Automated Canvas Section */}
      <section className="section-canvas-hero">
        <div className="canvas-container">
          
          <canvas ref={canvasRef} className="hero-canvas" />

          {/* Loading Overlay */}
          {!loaded && (
            <div className="loading-overlay">
              <div className="loading-text">Loading Assets... {loadingProgress}%</div>
              <div className="loading-bar"><div className="loading-fill" style={{ width: `${loadingProgress}%` }} /></div>
            </div>
          )}

          {/* Automated Overlays */}
          <div className="hero-overlays">
            
            <motion.div 
              className="scroll-indicator fixed-bottom"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2, duration: 2 }}
            >
              Scroll to explore
              <motion.div animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
                <ChevronDown size={20} />
              </motion.div>
            </motion.div>

            <motion.div className="hero-feature" style={{ opacity: text1Opacity, y: text1Y }}>
              <h2>100% Pure Extraction</h2>
              <p>Crafted to absolute perfection using premium indoor-grown flowers.</p>
            </motion.div>

            <motion.div className="hero-feature" style={{ opacity: text2Opacity, y: text2Y }}>
              <h2>Exotic Terpenes</h2>
              <p>A mesmerizing profile rich in earthy pine and bright lemon accents.</p>
            </motion.div>

            <motion.div className="hero-feature" style={{ opacity: text3Opacity, y: text3Y }}>
              <h2>Deeply Balanced</h2>
              <p>Designed to deliver a soothing body high and an uplifted mind simultaneously.</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Immersive Detail Section */}
      <section className="section-details">
        <div className="detail-block row">
          <motion.div 
            className="photo-container"
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            <img src="/images/image copy 3.png" alt="OG Kush Heritage" className="detail-photo" />
          </motion.div>
          <motion.h2 
            className="detail-text"
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            A true classic bred in <span className="highlight">Florida</span> in the early 1990s.
          </motion.h2>
        </div>
        
        <div className="detail-block row reverse">
          <motion.div 
            className="photo-container"
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
             <img src="/images/image copy 2.png" alt="Trichomes close-up" className="detail-photo" />
          </motion.div>
          <motion.h2 
            className="detail-text"
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          >
            Experience a deeply relaxing <span className="highlight">body high</span> perfectly paired with clear-headed cerebral effects.
          </motion.h2>
        </div>

        <div className="detail-block">
           <motion.div 
            className="photo-container full-width"
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
           >
             <img src="/images/image copy.png" alt="Premium Kush Jar" className="detail-photo" />
          </motion.div>
        </div>
      </section>

      {/* Specs Section with Stagger Animation */}
      <section className="section-specs">
        <div className="specs-grid">
          
          {/* Tech Specs */}
          <motion.div 
            className="spec-card"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h3 className="spec-title">Technical Specs</h3>
            <div className="spec-item">
              <span className="spec-label">Genetics</span>
              <span className="spec-value">Chemdawg × Lemon Thai × Hindu Kush</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Type</span>
              <span className="spec-value">Indica-dominant Hybrid</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Categories</span>
              <span className="spec-value">Cannabis Flowers, Hybrid, Indica</span>
            </div>
          </motion.div>

          {/* Effects Profile */}
          <motion.div 
            className="spec-card"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <h3 className="spec-title">Effects Profile</h3>
            <div className="effects-tags">
              {['Happy 😊', 'Relaxed 🧘', 'Euphoric ✨', 'Uplifted 🚀', 'Sleepy 💤'].map((effect, i) => (
                <motion.div 
                  key={effect}
                  className="effect-tag"
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4 + (i * 0.1) }}
                >
                  {effect}
                </motion.div>
              ))}
            </div>
          </motion.div>
          
        </div>
      </section>

      {/* Checkout / Pricing Station */}
      <section className="section-pricing">
        <motion.div 
          className="pricing-container"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.8 }}
        >
          <div className="rating-container">
            <div className="stars">
              <Star fill="#cba328" stroke="none" display="inline" />
              <Star fill="#cba328" stroke="none" display="inline" />
              <Star fill="#cba328" stroke="none" display="inline" />
              <Star fill="#cba328" stroke="none" display="inline" />
              <Star fill="#cba328" stroke="none" display="inline" />
            </div>
            <span className="reviews">(4 customer reviews)</span>
          </div>

          <h2 className="price-range">
            <span className="currency">₹</span>500.00 – <span className="currency">₹</span>2,000.00
          </h2>

          <form className="purchase-form" onSubmit={(e) => { e.preventDefault(); alert('Item added to cart!'); }}>
            <select className="quantity-select" defaultValue="1">
              <option value="1">10 Grams - ₹500.00</option>
              <option value="2">25 Grams - ₹1,000.00</option>
              <option value="3">50 Grams - ₹1,500.00</option>
              <option value="4">100 Grams - ₹2,000.00</option>
            </select>
            <button type="submit" className="btn-purchase">
              Add to Shopping Cart
            </button>
          </form>
        </motion.div>
      </section>

      <footer className="footer">
        <div className="footer-content">
          <p>© 2026 SANA P. Premium selections.</p>
          <p className="propagator">
            Propagated by <strong>ASHID RAHMAN</strong>
          </p>
          <div className="social-links">
            <a 
               href="https://www.instagram.com/axhid_rhmn?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==" 
               target="_blank" 
               rel="noopener noreferrer" 
               className="social-link instagram"
            >
              <InstagramIcon /> @axhid_rhmn
            </a>
            <a 
               href="https://wa.me/917034140451" 
               target="_blank" 
               rel="noopener noreferrer" 
               className="social-link whatsapp"
            >
              <WhatsAppIcon /> Message on WhatsApp
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
