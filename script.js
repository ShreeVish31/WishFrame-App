document.addEventListener("DOMContentLoaded", () => {
  // --- SERVICE WORKER ---
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js").then(reg => {
        console.log("PWA Registered");
        
        // Check for updates
        reg.onupdatefound = () => {
          const newWorker = reg.installing;
          newWorker.onstatechange = () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New version found! Reload to apply.
              window.location.reload();
            }
          };
        };
      }).catch(err => {
        console.warn("PWA failed", err);
      });
    });
  }

  // --- ELEMENTS ---
  const screens = document.querySelectorAll(".screen");
  const floatingContainer = document.getElementById("floatingElements");
  const body = document.body;
  
  // Buttons
  const btnStart = document.getElementById("btn-start");
  const btnThemeNext = document.getElementById("btn-theme-next");
  const btnDetailsNext = document.getElementById("btn-details-next");
  const btnCakeNext = document.getElementById("btn-cake-next");
  const btnMessageNext = document.getElementById("btn-message-next");
  const btnUploadNext = document.getElementById("btn-upload-next");
  const btnRestart = document.querySelectorAll(".btn-restart");
  
  // Inputs
  const themeCards = document.querySelectorAll(".theme-card");
  const inputName = document.getElementById("input-name");
  const inputAge = document.getElementById("input-age");
  const imageInput = document.getElementById("image-input");
  const uploadTrigger = document.getElementById("upload-trigger");
  const previewGrid = document.getElementById("preview-grid");
  
  // Functional Elements
  const cakeTrigger = document.getElementById("cake-trigger");
  const candleFlame = document.getElementById("candle-flame");
  const cakeMessage = document.getElementById("cake-message");
  const typedMessage = document.getElementById("typed-message");
  const slideshowContainer = document.getElementById("slideshow-container");
  const finalWish = document.getElementById("final-wish");
  
  // Audio Assets
  const audioSongs = {
    'audio-song-1': document.getElementById("audio-song-1"),
    'audio-song-2': document.getElementById("audio-song-2"),
    'audio-song-3': document.getElementById("audio-song-3")
  };
  const audioBlow = document.getElementById("audio-blow");
  let currentActiveAudio = null;
  const songModal = document.getElementById("song-modal");
  const songOptions = document.querySelectorAll(".song-option");
  const btnUnmuteManual = document.getElementById("btn-unmute-manual");
  
  // Global Audio Context for high-security browsers
  let audioCtx = null;
  function initAudioCtx() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  // --- STATE ---
  let state = {
    theme: null,
    name: "",
    age: "",
    images: [],
    currentScreenIndex: 0
  };

  // --- NAVIGATION ---
  function goToScreen(index) {
    const currentScreen = screens[state.currentScreenIndex];
    const nextScreen = screens[index];

    // GSAP Transition
    gsap.to(currentScreen, {
      opacity: 0,
      y: -20,
      duration: 0.5,
      onComplete: () => {
        currentScreen.classList.remove("active");
        nextScreen.classList.add("active");
        
        gsap.fromTo(nextScreen, 
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.5, clearProps: "all" }
        );
        
        state.currentScreenIndex = index;
        
        // Custom logic per screen
        if (index === 3) initCake(); // Cake screen
        if (index === 4) startTypewriter(); // Message screen
        if (index === 6) startSlideshow(); // Final screen
      }
    });
  }

  // --- THEME SYTEM ---
  function applyTheme(theme) {
    state.theme = theme;
    body.className = `theme-${theme}`;
    btnThemeNext.disabled = false;
    
    // Clear previous floating elements
    floatingContainer.innerHTML = "";
    
    if (theme === "love") {
      createFloatingElements("❤️", 20);
    } else {
      createFloatingElements("🎉", 15);
      createFloatingElements("✨", 10);
    }
  }

  function createFloatingElements(emoji, count) {
    for (let i = 0; i < count; i++) {
      const el = document.createElement("div");
      el.className = state.theme === "love" ? "heart" : "floating-item";
      el.textContent = emoji;
      el.style.left = Math.random() * 100 + "vw";
      el.style.fontSize = (Math.random() * 20 + 10) + "px";
      el.style.animationDuration = (Math.random() * 3 + 4) + "s";
      el.style.animationDelay = Math.random() * 5 + "s";
      
      // For friends theme we need a different animation style in CSS or inline
      if(state.theme !== "love") {
         el.style.position = "absolute";
         el.style.opacity = "0.5";
         el.style.animation = `float ${Math.random() * 5 + 5}s linear infinite`;
      }
      
      floatingContainer.appendChild(el);
    }
  }

  // --- SCREEN 1: HOME ---
  btnStart.addEventListener("click", () => {
    initAudioCtx();
    
    // UNLOCK ALL AUDIO
    Object.values(audioSongs).forEach(audio => {
       audio.muted = true;
       audio.play().then(() => {
         audio.pause();
         audio.muted = false;
         audio.currentTime = 0;
         audio.volume = 1.0;
       }).catch(() => {});
    });
    
    audioBlow.muted = true;
    audioBlow.play().then(() => { audioBlow.pause(); audioBlow.muted = false; }).catch(() => {});

    goToScreen(1);
    gsap.from(".theme-card", { 
      y: 50, 
      opacity: 0, 
      stagger: 0.2, 
      duration: 0.8,
      clearProps: "all"
    });
  });

  // --- SCREEN 2: THEME ---
  themeCards.forEach(card => {
    card.addEventListener("click", () => {
      themeCards.forEach(c => c.classList.remove("selected"));
      card.classList.add("selected");
      applyTheme(card.dataset.theme);
    });
  });

  btnThemeNext.addEventListener("click", () => goToScreen(2));

  // --- SCREEN 3: DETAILS ---
  btnDetailsNext.addEventListener("click", () => {
    if (!inputName.value) {
      alert("Please enter a name!");
      return;
    }
    state.name = inputName.value;
    state.age = inputAge.value;
    goToScreen(3);
  });

  // --- SCREEN 4: CAKE ---
  function initCake() {
    gsap.set(".cake-layer", { scale: 0, opacity: 0 });
    gsap.set(".candle", { y: -20, opacity: 0 });
    
    gsap.to(".layer-bottom", { scale: 1, opacity: 1, duration: 1, ease: "back.out(1.7)" });
    gsap.to(".layer-middle", { scale: 1, opacity: 1, duration: 1, delay: 0.3, ease: "back.out(1.7)" });
    gsap.to(".layer-top", { scale: 1, opacity: 1, duration: 1, delay: 0.6, ease: "back.out(1.7)" });
    gsap.to(".candle", { y: 0, opacity: 1, duration: 0.8, delay: 1, ease: "bounce.out" });
  }

  cakeTrigger.addEventListener("click", () => {
    if(candleFlame.style.display === "none") return;
    
    gsap.to(candleFlame, { opacity: 0, scale: 0, duration: 0.3 });
    audioBlow.play();
    
    // Animation for all layers on click
    gsap.to(".cake-layer", { y: 5, duration: 0.1, yoyo: true, repeat: 1 });
    
    confetti({
      particleCount: 150,
      spread: 70,
      origin: { y: 0.6 },
      colors: state.theme === "love" ? ["#ff4d8d", "#ff85a2", "#ffffff"] : ["#00d2ff", "#3a7bd5", "#ffffff"]
    });

    setTimeout(() => {
      candleFlame.style.display = "none";
      cakeMessage.style.display = "flex";
      gsap.from(btnCakeNext, { y: 20, opacity: 0, duration: 0.5 });
    }, 1000);
  });

  btnCakeNext.addEventListener("click", () => goToScreen(4));

  // --- SCREEN 5: MESSAGE ---
  function startTypewriter() {
    const loveMessages = [
      `To the most beautiful ${state.name} ❤️,\n\nOn this magical day, I want you to know that you are the light in my world. Every year with you is a new adventure in love.\n\nHappy ${state.age ? state.age + 'th ' : ''}Birthday! You deserve all the happiness in the universe.\n\nForever yours...`,
      `My Dearest ${state.name} ✨,\n\nCounting the stars, I found that they pale in comparison to the sparkle in your eyes. May this new year of your life be filled with endless laughter.\n\nHappy Birthday! May all your dreams come true. ❤️`
    ];
    
    const friendMessages = [
      `Yo ${state.name}! 🚀,\n\nAnother trip around the sun and you're still as legendary as ever. Thanks for keeping it real and being the best partner in crime.\n\nHappy ${state.age ? state.age + 'th ' : ''}Birthday! Let's make some bad decisions together soon. 🎉`,
      `Happy Birthday, ${state.name}! 🎂,\n\nTo the one who knows all my secrets and still sticks around. Wishing you a year of peak vibes and zero lag.\n\nStay awesome, stay wild! 🤘`
    ];

    const themeMessages = state.theme === 'love' ? loveMessages : friendMessages;
    const text = themeMessages[Math.floor(Math.random() * themeMessages.length)];
    
    typedMessage.innerHTML = ""; // Use innerHTML for breaks
    let i = 0;
    
    function type() {
      if (i < text.length) {
        const char = text.charAt(i);
        typedMessage.innerHTML += char === '\n' ? '<br>' : char;
        i++;
        setTimeout(type, 50);
      }
    }
    
    setTimeout(type, 800);
  }

  btnMessageNext.addEventListener("click", () => goToScreen(5));

  // --- SCREEN 6: UPLOAD ---
  uploadTrigger.addEventListener("click", () => imageInput.click());

  imageInput.addEventListener("change", (e) => {
    const files = Array.from(e.target.files);
    if (files.length < 1) return;

    previewGrid.innerHTML = "";
    state.images = [];

    files.slice(0, 10).forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        state.images.push(event.target.result);
        
        const div = document.createElement("div");
        div.className = "preview-item";
        div.innerHTML = `<img src="${event.target.result}">`;
        previewGrid.appendChild(div);
        
        if (state.images.length >= 4) {
          btnUploadNext.disabled = false;
        }
      };
      reader.readAsDataURL(file);
    });

    uploadTrigger.querySelector("h3").textContent = `${files.length} Photos Selected`;
  });

  btnUploadNext.addEventListener("click", () => {
    songModal.classList.add("active");
  });

  songOptions.forEach(option => {
    option.addEventListener("click", () => {
      initAudioCtx(); // Resume again on selection
      const audioId = option.dataset.audio;
      songModal.classList.remove("active");
      startSlideshow(audioId);
      goToScreen(6);
    });
  });

  // --- SCREEN 7: FINAL ---
  function startSlideshow(audioId) {
    if(currentActiveAudio) {
      currentActiveAudio.pause();
      currentActiveAudio.currentTime = 0;
    }

    const selectedAudio = audioSongs[audioId] || audioSongs['audio-song-3'];
    currentActiveAudio = selectedAudio;
    
    selectedAudio.volume = 1.0;
    selectedAudio.muted = false;

    console.log("Attempting to play audio element:", audioId);

    const playPromise = selectedAudio.play();
    if (playPromise !== undefined) {
      playPromise.catch(error => {
        console.log("Playback failed. Showing manual button.");
        btnUnmuteManual.style.display = "flex";
        btnUnmuteManual.onclick = () => {
          selectedAudio.play();
          btnUnmuteManual.style.display = "none";
        };
      });
    }
    
    slideshowContainer.innerHTML = "";
    finalWish.textContent = `Happy Birthday, ${state.name}! 🎂`;
    
    state.images.forEach((src, idx) => {
      const img = document.createElement("img");
      img.src = src;
      img.className = "slideshow-img" + (idx === 0 ? " active" : "");
      slideshowContainer.appendChild(img);
    });

    let currentIdx = 0;
    const slides = document.querySelectorAll(".slideshow-img");
    
    if (slides.length === 0) return;

    const interval = setInterval(() => {
      if (state.currentScreenIndex !== 6) {
        clearInterval(interval);
        return;
      }
      
      slides[currentIdx].classList.remove("active");
      currentIdx = (currentIdx + 1) % slides.length;
      slides[currentIdx].classList.add("active");
      
      gsap.fromTo(slides[currentIdx], { scale: 1.2 }, { scale: 1, duration: 3 });
      
    }, 3000);
    
    // Sparkles/Confetti loop
    const sideConfetti = setInterval(() => {
       if (state.currentScreenIndex !== 6) {
        clearInterval(sideConfetti);
        return;
      }
      confetti({
        particleCount: 2,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: state.theme === "love" ? ["#ff4d8d"] : ["#00d2ff"]
      });
      confetti({
        particleCount: 2,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: state.theme === "love" ? ["#ff85a2"] : ["#3a7bd5"]
      });
    }, 250);
  }

  btnRestart.forEach(btn => {
    btn.addEventListener("click", () => {
      // STOP ALL AUDIO
      if(currentActiveAudio) {
        currentActiveAudio.pause();
        currentActiveAudio.currentTime = 0;
      }
      audioBlow.pause();
      audioBlow.currentTime = 0;
      location.reload();
    });
  });

  // GSAP Entrance
  gsap.from(".gsap-reveal", {
    y: 30,
    opacity: 0,
    duration: 1,
    stagger: 0.3,
    ease: "power2.out",
    delay: 0.1,
    clearProps: "opacity" // Ensure CSS takes over after animation
  });
});