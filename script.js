const card = document.getElementById("card");
const heartRain = document.querySelector(".heart-rain");
const nightToggle = document.getElementById("nightToggle");
const bgMusic = document.getElementById("bgMusic");
const refreshBtn = document.getElementById("refreshBtn");
const birthdayCard = document.getElementById("birthdayCard");



const lifeStats = document.getElementById("lifeStats");
const credits = document.querySelector(".credits");
const replayCreditsBtn = document.getElementById("replayCreditsBtn");
const creditsMusic = document.getElementById("creditsMusic");

const countdown = document.getElementById("countdown");
// const birthday = new Date("February 27, 2023 00:00:00");


let vallyActive = true;
let musicStarted = false;
let userMutedMusic = false;
let currentStep = -1;
let currentStory = null;   // yesStory or noStory
let branchStep = 0;        // index for yes/no story
let userChoice = null; // "yes" or "no"
let isTransitioning = false;
let heartTapCount = 0;



const greetingStep = document.getElementById("greetingStep");
const storyStep = document.getElementById("storyStep");

const storyImage = document.getElementById("storyImage");
const storyTitle = document.getElementById("storyTitle");
const storyText = document.getElementById("storyText");


const nextBtn = document.getElementById("nextBtn");

const finalChoice = document.getElementById("finalChoice");
const yesBtn = document.getElementById("yesBtn");
const noBtn = document.getElementById("noBtn");
const storyEndBtn = document.getElementById("storyEndBtn");

const preloadImages = [
  "images/story/img2.jpg",
  "images/story/img3.jpg",
  "images/story/img4.jpg",
  "images/story/img5.jpg",
  "images/story/img6.jpg",
  "images/story/img7.jpg",
  "images/story/img9.jpg",
  "images/story/img10.jpg",
  "images/story/img11.jpg",
  "images/story/img66.jpg",
  

  "images/vally/exited.webp",
  "images/vally/pointing.webp",
  "images/vally/Happy jump.webp",
  "images/vally/hands n hips.webp",
  "images/vally/nerd explain.webp",
  "images/vally/explain.webp",
  "images/vally/secret.webp",
  "images/vally/pointing up.webp",
  "images/vally/refresh.webp",
  "images/vally/sad concern.webp",
  "images/vally/laughing shy.webp",
  "images/vally/explain question.webp",
  "images/vally/music.webp",
  "images/vally/moon.webp",
  "images/vally/confused.webp",
  "images/vally/embearreced.webp",
  "images/vally/shy.webp",
  "images/vally/pointing1.webp",
  
];

/* ================= IMAGE CACHE ================= */

const imageCache = {};
let vallyReady = false;

function preloadAndDecode(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = src;

    img.onload = async () => {
      if (img.decode) {
        try {
          await img.decode();
        } catch (e) {}
      }
      imageCache[src] = img;
      resolve();
    };
  });
}

Promise.all(
  preloadImages.map(src => preloadAndDecode(src))
).then(() => {
  vallyReady = true;
  console.log("All images fully decoded ✅");
});



function warmUpStoryImage() {
  if (!storyImage) return;

  // Use first real story image
  storyImage.src = "images/story/img2.jpg";
  storyImage.style.visibility = "hidden";

  requestAnimationFrame(() => {
    storyImage.style.visibility = "visible";
  });
}



const storySteps = [

  { text:" I Have A Little message For you...💌"
  },
  {
    
    text: "I hope This Card Brings a Smile to your Face 😊<br> and Warms your Heart 💖",
    image: "images/story/img2.jpg"
  },
  
  {
    
    text: "I Value Your Frendship A Lot, and I wanted to create something special for you on this Valentine's day 💫",
    image: "images/story/img3.jpg"
  },
  {
    
    text: "I wanna Say That you are not forgotten, you are cared for and you are Appriciated 💕",
    image: "images/story/img4.jpg"
  },
  {
    
    text: "So, Always Stay Happy, Keep Smiling Laughing and Enjoying Life💫",
    image: "images/story/img5.jpg"
  },
  {
   
    text: "And I wish you Helthy, Successful and Love filled life ahead 💖",
    image: "images/story/img66.jpg"
  },
  {
    text: "Eat healthy, Sleep well, Take care of yourself,  and never forget to be kind to yourself and others 💫",
    image: "images/story/img7.jpg"

  },
  {
    
    text: "I know we have some ups and downs between us, but no matter what you can always count on me to be there for you.💫",
    image:  "images/story/img9.jpg"
  },
  {
    
    text: "I hope that this card can be a little reminder of how much you are cared and valued, not just by me but by many people around you.😊",
    image:  "images/story/img11.jpg"
  },

  {
    
    text: "so i have one question to ask you.",
    image: "images/story/img6.jpg"
  }
  
];









let redHeartCount = 0;
let birthdayUnlocked = false;
let manualNightMode = false;
let birthdayReached = false;



/* ================= STORY HANDLING ================= */




// card.addEventListener("click", () => {
//   card.classList.toggle("open");
//   heartRain.style.filter = card.classList.contains("open")
//     ? "blur(1px)"
//     : "none";
// });

card.addEventListener("click", () => {
  if (vallyActive) return;

  card.classList.toggle("open");
  heartRain.style.filter = card.classList.contains("open")
    ? "blur(1px)"
    : "none";
});


refreshBtn.addEventListener("click", (e) => {
  e.stopPropagation(); // don’t close card
  location.reload();  // clean restart
});


nextBtn.addEventListener("click", (e) => {
  e.stopPropagation();

  if (isTransitioning) return;
  isTransitioning = true;
  nextBtn.disabled = true;

  // 👉 BRANCH STORY MODE
  if (currentStory) {
    if (branchStep < currentStory.length - 1) {
      branchStep++;
      renderBranchStory();
    }
    unlockNext();
    return;
  }

  // 👉 MAIN STORY MODE
  if (currentStep === -1) {
    greetingStep.classList.remove("active");

    setTimeout(() => {
      greetingStep.classList.add("hidden");
      storyStep.classList.remove("hidden");
      currentStep = 0;
      renderStory();
      unlockNext()
    });
    return;
  }

  if (currentStep < storySteps.length - 1) {
    transitionStep(() => {
      currentStep++;
      renderStory();
      unlockNext();
    });
  }
});


/* Fade helpers */

function unlockNext() {
  requestAnimationFrame(() => {
    isTransitioning = false;
    nextBtn.disabled = false;
  });
}

function fadeOutGreeting(callback) {
  const greeting = document.getElementById("greetingStep");
  greeting.classList.remove("show");

  setTimeout(() => {
    greeting.classList.add("hidden");
    callback();
  }, 600);
}

function fadeOutStory(callback) {
  storyStep.classList.remove("show");
  setTimeout(callback, 600);
}

/* ---------------- TRANSITIONS ---------------- */

function transitionStep(callback) {
  storyStep.classList.remove("active");
  setTimeout(callback, 600);
}





// function renderStory() {

//   // Greeting visible
//   if (currentStep === -1) {
//     greetingStep.classList.add("active");
//     storyStep.classList.add("hidden");
//     finalChoice.classList.add("hidden");
//     return;
//   }

//   const step = storySteps[currentStep];

//   // storyImage.classList.remove("show");

//   // storyImage.onload = () => {
//   //   requestAnimationFrame(() =>{
//   //     storyImage.classList.add("show");

//   //   });
    
//   // };

//   storyImage.onload = null;
//   storyImage.src = step.image;


//   storyImage.src = step.image;
//   storyText.innerHTML = step.text.replace(/\n/g, "<br>");

//   console.log("Loading image:", step.image);


//   storyStep.classList.remove("hidden");




//   storyStep.classList.remove("active");

//     setTimeout(() => {
//       storyStep.classList.add("active");
//     }, 50); 

  

//   if (currentStep === storySteps.length - 1) {
//     finalChoice.classList.remove("hidden");
//     nextBtn.style.display = "none";
//   } else {
//     finalChoice.classList.add("hidden");
//     nextBtn.style.display = "inline-block";
//   }
// }


// function renderStory() {
//   const step = storySteps[currentStep];

//   storyText.innerHTML = step.text.replace(/\n/g, "<br>");

//   if (step.image) {
//     storyImage.src = step.image;
//     storyImage.style.display = "block";
//   } else {
//     storyImage.style.display = "none";
//   }

//   storyStep.classList.add("active");

//   if (currentStep === storySteps.length - 1) {
//     finalChoice.classList.remove("hidden");
//     nextBtn.style.display = "none";
//   } else {
//     finalChoice.classList.add("hidden");
//     nextBtn.style.display = "inline-block";
//   }
// }

function renderStory() {
  const step = storySteps[currentStep];

  //  Lock next button until paint finishes
  isTransitioning = true;
  nextBtn.disabled = true;

  // Update everything BEFORE paint
  storyText.innerHTML = step.text.replace(/\n/g, "<br>");

  if (step.image) {
    storyImage.src = step.image;
    storyImage.style.display = "block";
  } else {
    storyImage.style.display = "none";
  }

  // Force atomic paint
  requestAnimationFrame(() => {
    storyStep.classList.add("active");

    unlockNext(); //  unlock after render
  });

  if (currentStep === storySteps.length - 1) {
    finalChoice.classList.remove("hidden");
    nextBtn.style.display = "none";
  } else {
    finalChoice.classList.add("hidden");
    nextBtn.style.display = "inline-block";
  }
}


function startBranchStory(storyArray) {
  currentStory = storyArray;
  branchStep = 0;

  finalChoice.classList.add("hidden");
  nextBtn.style.display = "inline-block"; // 👈 SHOW NEXT
  storyEndBtn.classList.add("hidden");
  storyStep.classList.remove("hidden");
  storyStep.classList.add("active");

  renderBranchStory();
}




function renderBranchStory() {
  const step = currentStory[branchStep];

  isTransitioning = true;
  nextBtn.disabled = true;

  storyText.innerHTML = step.text.replace(/\n/g, "<br>");

  if (step.image) {
    storyImage.src = step.image;
    storyImage.style.display = "block";
  } else {
    storyImage.style.display = "none";
  }

  requestAnimationFrame(() => {
    unlockNext();
  });

  if (branchStep === currentStory.length - 1) {
    nextBtn.style.display = "none";
    storyEndBtn.classList.remove("hidden");
  } else {
    nextBtn.style.display = "inline-block";
    storyEndBtn.classList.add("hidden");
  }
}



/* ================= EVERYTHING BELOW IS UNCHANGED ================= */




/* Night mode toggle button */
nightToggle.addEventListener("click", () => {
  manualNightMode = !manualNightMode;
  updateNightMode();
});


const musicToggle = document.getElementById("musicToggle");

musicToggle.addEventListener("click", (e) => {
  e.stopPropagation();

  if (bgMusic.paused) {
    userMutedMusic = false;     // ✅ user allows music
    bgMusic.play().catch(() => {});
    musicToggle.textContent = "🔊";
  } else {
    userMutedMusic = true;      // ✅ user intentionally muted
    bgMusic.pause();
    musicToggle.textContent = "🔇";
  }
});



/* Night mode detection */
function checkNightMode() {
  if (!manualNightMode) {
    const hour = new Date().getHours();
    const isNight = hour >= 18 || hour < 6; // 6 PM to 6 AM
    
    if (isNight) {
      document.body.classList.add("night-mode");
    } else {
      document.body.classList.remove("night-mode");
    }
  }
}

function updateNightMode() {
  if (manualNightMode) {
    document.body.classList.add("night-mode");
  } else {
    document.body.classList.remove("night-mode");
  }
}

// Check on page load
checkNightMode();

// Check every minute for time changes (only if manual mode is off)
setInterval(() => {
  if (!manualNightMode) {
    checkNightMode();
  }
}, 60000);

/* Create falling hearts */
function createHeart() {
  const heart = document.createElement("div");
  
  // 30% chance for red heart, 70% for lavender
  const isRed = Math.random() < 0.3;
  
  if (isRed) {
    heart.classList.add("heart", "red-heart");
    heart.innerText = "❤️";
  } else {
    heart.classList.add("heart");
    heart.innerText = "💜";
  }

  const size = Math.random() * 20 + 20; // size in px (20-40px)
  heart.style.fontSize = `${size}px`;
  heart.style.left = `${Math.random() * 100}%`;
  heart.style.animationDuration = `${Math.random() * 5 + 6}s`;

  heartRain.appendChild(heart);
  
  // Make red hearts clickable
   if (isRed) {
    heart.addEventListener("click", (e) => {
  e.stopPropagation();

  const rect = heart.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;

  burstHeart(centerX, centerY);
  heartTapCount++;
  showHeartCounter(centerX, centerY);
  

  heart.remove();

  if (!birthdayUnlocked) {
    redHeartCount++;
    if (redHeartCount === 24) unlockBirthday();
  }
});
  }

  setTimeout(() => heart.remove(), 12000);
}




/* Create burst mini hearts when red heart is clicked */
function burstHeart(x, y) {
  const burstCount = 8; // number of mini hearts
  
  for (let i = 0; i < burstCount; i++) {
    const miniHeart = document.createElement("div");
    miniHeart.innerText = "❤️";
    miniHeart.style.position = "fixed";
    miniHeart.style.left = `${x}px`;
    miniHeart.style.top = `${y}px`;
    miniHeart.style.pointerEvents = "none";
    miniHeart.style.fontSize = "1.5rem";
    miniHeart.style.textShadow = "0 0 10px #ff1744, 0 0 20px rgba(255, 23, 68, 0.5)";
    miniHeart.style.filter = "drop-shadow(0 0 8px rgba(255, 23, 68, 0.4))";
    
    heartRain.appendChild(miniHeart);
    
    // Calculate angle for each heart
    const angle = (i / burstCount) * Math.PI * 2;
    const distance = 150 + Math.random() * 100;
    const endX = Math.cos(angle) * distance;
    const endY = Math.sin(angle) * distance;
    
    // Animate burst
    let startTime = Date.now();
    const duration = 600;
    
    function animate() {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      
      miniHeart.style.opacity = 1 - progress;
      miniHeart.style.transform = `translate(${endX * easeOut}px, ${endY * easeOut}px) scale(${1 - progress * 0.7})`;
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        miniHeart.remove();
      }
    }
    
    animate();
  }
}

function showHeartCounter(x, y) {
  const counter = document.createElement("div");
  counter.className = "heart-counter";
  counter.textContent = heartTapCount;

  counter.style.left = `${x}px`;
  counter.style.top = `${y}px`;

  document.body.appendChild(counter);

  setTimeout(() => {
    counter.remove();
  }, 800);
}


function launchConfettiCannons(amountPerSide = 80) {
  const colors = [
    "#ff4d6d",
    "#ffbe0b",
    "#3a86ff",
    "#8338ec",
    "#06d6a0",
    "#ff006e"
  ];

  const total = amountPerSide * 2;

  for (let i = 0; i < total; i++) {
    const piece = document.createElement("div");
    piece.classList.add("confetti-piece");

    const size = Math.random() * 6 + 6;
    piece.style.width = `${size}px`;
    piece.style.height = `${size * 1.5}px`;
    piece.style.backgroundColor =
      colors[Math.floor(Math.random() * colors.length)];

    document.body.appendChild(piece);

    // Decide left or right cannon
    const fromLeft = i < amountPerSide;

    const startX = fromLeft ? 0 : window.innerWidth;
    const startY = window.innerHeight * 0.75;

    piece.style.left = `${startX}px`;
    piece.style.top = `${startY}px`;

    // Angle
    const angle = fromLeft
      ? Math.random() * 60 - 30      // shoot right side
      : Math.random() * 60 + 150;    // shoot left side

    const velocity = Math.random() * 8 + 8;

    let vx = Math.cos(angle * Math.PI / 180) * velocity;
    let vy = Math.sin(angle * Math.PI / 180) * velocity;


    let x = startX;
    let y = startY;
    let gravity = 0.35;
    let rotation = Math.random() * 360;
    let rotationSpeed = Math.random() * 10;

    function animate() {
      vy += gravity;
      x += vx;
      y += vy;
      rotation += rotationSpeed;

      piece.style.transform = `translate(${x - startX}px, ${y - startY}px) rotate(${rotation}deg)`;

      if (y < window.innerHeight + 100) {
        requestAnimationFrame(animate);
      } else {
        piece.remove();
      }
    }

    animate();
  }
}


function fireCannonWaves(waves = 5, delay = 400) {
  let count = 0;

  const interval = setInterval(() => {
    launchConfettiCannons(60);
    count++;

    if (count >= waves) {
      clearInterval(interval);
    }
  }, delay);
}





/* Unlock birthday card */
function unlockBirthday() {
  birthdayUnlocked = true;
  heartRain.innerHTML = "";
  card.style.opacity = "0";
  card.style.transform = "scale(0.92)";

  updateCountdown();
  setInterval(updateCountdown, 1000);


  setTimeout(() => {
    birthdayCard.classList.remove("hidden");
    birthdayCard.classList.add("show");

    fireCannonWaves(6, 500); // 🎉 BOOM
  }, 600);
}

/* Create tap hearts */
function createTapHeart(x, y) {
  const heart = document.createElement("div");
  heart.classList.add("tap-heart");
  heart.innerText = "💙";
  heart.style.left = `${x}px`;
  heart.style.top = `${y}px`;
  
  heartRain.appendChild(heart);
  
  setTimeout(() => {
    heart.remove();
  }, 600);
}

/* Listen for taps anywhere on the page */
document.addEventListener("click", (e) => {
  if (
    !e.target.closest(".card") &&
    !e.target.closest(".vally-chat-modal") &&
    !e.target.closest(".vally-chat-fab") &&
    !e.target.closest(".vally-chat-pill")
  ) {
    createTapHeart(e.clientX, e.clientY);
  }
});

/* Heart spawn rate (mobile-safe) */
// setInterval(createHeart, 100);
const isMobile = window.innerWidth < 768;
const heartInterval = isMobile ? 350 : 220;

setInterval(createHeart, heartInterval);



function getNextBirthday() {
  const now = new Date();
  const currentYear = now.getFullYear();

  let birthday = new Date(`February 27, ${currentYear} 00:00:00`);

  // If this year's birthday already passed → use next year
  if (birthday < now) {
    birthday = new Date(`February 27, ${currentYear + 1} 00:00:00`);
  }

  return birthday;
}

// let birthday = getNextBirthday();

let birthday = new Date(Date.now() + 5000);





// function updateCountdown() {
//   const now = new Date();
//   const timeRemaining = birthday - now;

//   if (timeRemaining > 0) {
//     const days = Math.floor(timeRemaining / (1000 * 60 * 60 * 24));
//     const hours = Math.floor((timeRemaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
//     const minutes = Math.floor((timeRemaining % (1000 * 60 * 60)) / (1000 * 60));
//     const seconds = Math.floor((timeRemaining % (1000 * 60)) / 1000);

//     countdown.textContent = `Your Birthday is in ${days} days, ${hours} hours, ${minutes} minutes, ${seconds} seconds`;
//   } else {
//     countdown.textContent = "Happy Birthday!";
//     // Show the hidden birthday card here
//     classList.remove("hidden")
//     classList.add("show")
   
//   }
// }

function updateCountdown() {
  const now = new Date();
  const timeRemaining = birthday - now;

  if (timeRemaining > 0) {
    const days = Math.floor(timeRemaining / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeRemaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeRemaining % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeRemaining % (1000 * 60)) / 1000);

    countdown.textContent =
      `🎂 Birthday is in ${days}d ${hours}h ${minutes}m ${seconds}s`;
  } else {
    countdown.textContent = "🎉 Happy Birthday!";

    if (!birthdayReached) {
      birthdayReached = true;
      onBirthdayReached();
    }
  }
}

[nextBtn, storyEndBtn].forEach(btn => {
  btn.addEventListener("click", e => e.stopPropagation());
});


yesBtn.addEventListener("click", (e) => {
  userChoice = "yes";
  e.stopPropagation();
  startBranchStory(yesStory);
});

noBtn.addEventListener("click", (e) => {
  userChoice = "no";
  e.stopPropagation();
  startBranchStory(noStory);
});

storyEndBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  endStory();
});



/* ================= VALLY GUIDE LOGIC ================= */

const vallyOverlay = document.getElementById("vallyOverlay");
const vallyText = document.getElementById("vallyText");
const vallyImage = document.getElementById("vallyImage");
const vallyNext = document.getElementById("vallyNext");

let vallyStep = 0;


let vallyEnding = [];
let vallyEndingStep = 0;

let isVallyTyping = false;
let vallyTypingInterval = null;




const vallyIntro = [
  {
    text: "Hi! I’m Vally 😊<br>I'm your Valentine's day card.",
    image: "images/vally/exited.webp"
  },
  {
    text: "Heyy, I know youu...😊<br> You are Sajeeka, right!?.",
    image: "images/vally/pointing.webp"
  },
  {
    text: "Guy who created me told me about you!<br> hello, how are you?<br>You are amazing as the stroies i heard about you .",
    image: "images/vally/pointing.webp"
  },
  {
    text: "well, this is a special card,<br> it’s not like the other cards<br> you have seen before.<br>💖",
    image: "images/vally/exited.webp"
  },
  {
    text: "I'm the only card in the world that is talking!<br>and creator made me just for you!<br>Isn’t that amazing?😊",
    image: "images/vally/hands n hips.webp"
  },

  {
    text: "Please allow me to show you around.",
    image: "images/vally/explain.webp"
  },

  {
    text: "This is a special card 💌<br>You can tap it to open.<br> creator Has A Message For you",
    image: "images/vally/nerd explain.webp"
  },
   {
    text: "I hope It Will Make Your day Better 💫",
    image: "images/vally/pointing up.webp"
  },

   {
    text: "Oh!, almost forgot... <br>there are three buttons.<br> the refresh button will load the card",
    image: "images/vally/refresh.webp"
  },
   {
    text: "Moon button is for the dark mode<br> in case it's too bright to your eyes.",
    image: "images/vally/moon.webp"
  },

  {
    text: "and fianlly, the music button.<br> you can turn it on and off as you like 🎵",
    image: "images/vally/music.webp"
  },

  
  {
    text: "There are tiny hearts falling too 💜❤️<br>Some are more special than others 😉",
    image: "images/vally/Happy jump.webp"
  },
  {
    text: "Pssst...<br> try tapping on the red hearts<br> if you see them!<br> They have a little surprise <br>for you 🎁",
    image: "images/vally/secret.webp"
  },
  {
    text: "I want to apologize in advance, if there are mishaps in the card.",
    image: "images/vally/sad concern.webp"
  },
  {
    text: "Creator said he tried everything <br>to make it work perfectly, <br>but you know, sometimes things just don’t go as planned 😅",
    image: "images/vally/nerd explain.webp"
  },
  {
    text: "Creator said he made me with one brain cell, so I might be a little slow sometimes 🧠💤",
    image: "images/vally/explain question.webp"
  },
  {
    text: "He said you have 2 very big brain cells,<br> so you are already smarter than me!<br> But please be patient with me<br> if I mess up sometimes 🙏",
    image: "images/vally/laughing shy.webp"

  },
   {
    text: "Okay, I think that’s all for the introduction.<br> I’ll be here if you need me!<br> Just tap the next button<br> to Read the message.",
    image: "images/vally/Happy jump.webp"
  }
];


const vallyYesEnding = [
  {
    text: "I knew it 💖<br>I could feel it somehow.",
    image: "images/vally/exited.webp"
  },
  {
    text: "Thank you for taking your time to see this card ✨",
    image: "images/vally/Happy jump.webp"
  },
  {
    text: "I’m very happy that you enjoyed it 💌",
    image: "images/vally/Happy jump.webp"
  }, 
   {
    text: "Didn't you found the surprice yet? <br> Try tapping on the red hearts if you see them!<br> They have a little surprise for you 🎁",
    image: "images/vally/nerd explain.webp"
  },
];

const vallyNoEnding = [
  {
    text: "Well, that was unexpected<br>But,that’s okay 🌱",
    image: "images/vally/laughing shy.webp"
  },
  {
    text: "Being honest is braver than saying yes for the wrong reasons.",
    image: "images/vally/laughing shy.webp"
  },
  {
    text: "Thank you for being true to your heart 💙",
    image: "images/vally/laughing shy.webp"
  },
  {
    text: "Didn't you found the surprice yet? <br> Try tapping on the red hearts if you see them!<br> They have a little surprise for you 🎁",
    image: "images/vally/nerd explain.webp"
  },
];


const yesStory = [
  {
    text: "You said yes… 💖",
    image: "images/story/img6.jpg"
  },
  {
    text: "That honestly means a lot.",
    image: "images/story/img6.jpg"
  },
  {
    text: "I’ve been waiting to hear that.",
    image: "images/story/img6.jpg"
  }
];

const noStory = [
  {
    text: "You said no… 🌱",
  },
  {
    text: "And that’s completely okay.",
  },
  {
    text: "Thank you for being honest.",
  },
 

];






// window.addEventListener("load", () => {
//   showVallyIntro();
// });

document.addEventListener("DOMContentLoaded", () => {
  warmUpStoryImage();
  showVallyIntro();
});



function showVallyIntro() {
  if (!vallyReady) {
    setTimeout(showVallyIntro, 100);
    return;
  }

  vallyChatFab?.classList.add("hidden");
  document.querySelector(".scene").classList.add("locked");
  document.querySelector(".scene").style.filter = "blur(4px)";
  vallyOverlay.classList.remove("hidden");
  vallyStep = 0;
  updateVally();
}





function updateVally() {
  const step = vallyIntro[vallyStep];

  const cached = imageCache[step.image];
  if (cached) {
    vallyImage.src = cached.src;
  } else {
    vallyImage.src = step.image; // fallback
  }

  typeVallyText(step.text);
}



 

vallyNext.addEventListener("click", () => {
  startBackgroundMusic(); // Ensure music starts on first interaction with Vally
  if (isVallyTyping) return; // 🚫 don’t skip typing

  // INTRO FLOW
  if (!vallyEnding.length) {
    vallyStep++;
    if (vallyStep < vallyIntro.length) {
      updateVally();
    } else {
      hideVally();
    }
    return;
  }

  // ENDING FLOW
  vallyEndingStep++;
  if (vallyEndingStep < vallyEnding.length) {
    updateVallyEnding();
  } else {
    vallyNext.style.display = "none";
  }


   setTimeout(() => {
      hideVally();
    }, 9999);

});



// function hideVally() {
//   document.querySelector(".scene").style.filter = "none";
//   vallyOverlay.classList.add("hidden");
// }

function hideVally() {
  const scene = document.querySelector(".scene");
  scene.style.filter = "none";
  scene.classList.remove("locked");
  vallyOverlay.classList.add("hidden");

  vallyActive = false; //  allow interaction
  vallyChatFab?.classList.remove("hidden");
}


function endStory() {
  storyEndBtn.classList.add("hidden");

  card.style.opacity = "0";
  card.style.transform = "scale(0.92) rotateX(12deg)";

  setTimeout(() => {
    card.style.display = "none";
    showVallyEnding();
  }, 800);
}





function updateVallyEnding() {
  const step = vallyEnding[vallyEndingStep];

  const cached = imageCache[step.image];
  if (cached) {
    vallyImage.src = cached.src;
  } else {
    vallyImage.src = step.image;
  }

  typeVallyText(step.text);
}



function showVallyEnding() {
  vallyChatFab?.classList.add("hidden");
  document.querySelector(".scene").style.filter = "blur(4px)";
   vallyOverlay.classList.remove("hidden");

  // Choose correct dialogue set
  vallyEnding = userChoice === "yes"
    ? vallyYesEnding
    : vallyNoEnding;

  vallyEndingStep = 0;
  vallyNext.style.display = "inline-block";
  updateVallyEnding();
}


function fadeInAudio(audio, targetVolume = 0.6, duration = 2000) {
  audio.volume = 0;
  audio.play();

  const stepTime = 50;
  const steps = duration / stepTime;
  const volumeStep = targetVolume / steps;

  const fadeInterval = setInterval(() => {
    if (audio.volume < targetVolume) {
      audio.volume = Math.min(audio.volume + volumeStep, targetVolume);
    } else {
      clearInterval(fadeInterval);
    }
  }, stepTime);
}


function startBackgroundMusic() {

  // 🛑 DO NOT auto-play if user muted it manually
  if (userMutedMusic) return;

  if (!musicStarted) {
    fadeInAudio(bgMusic, 0.6, 2500);
    musicStarted = true;
  }

  if (bgMusic.paused) {
    bgMusic.play().catch(() => {});
  }

  bgMusic.volume = 0.35;
  bgMusic.loop = true;

  musicToggle.textContent = "🔊";

  document.removeEventListener("click", startBackgroundMusic);
  document.removeEventListener("touchstart", startBackgroundMusic);
}


// Start music on FIRST user interaction anywhere
document.addEventListener("click", startBackgroundMusic);
document.addEventListener("touchstart", startBackgroundMusic);



function typeVallyText(htmlText, speed = 35, callback) {
  clearInterval(vallyTypingInterval);
  isVallyTyping = true;
  vallyNext.disabled = true;

  vallyText.innerHTML = "";

  let i = 0;
  const tempDiv = document.createElement("div");
  tempDiv.innerHTML = htmlText;
  const text = tempDiv.innerHTML;

  vallyTypingInterval = setInterval(() => {
    vallyText.innerHTML = text.slice(0, i);
    i++;

    if (i > text.length) {
      clearInterval(vallyTypingInterval);
      isVallyTyping = false;
      vallyNext.disabled = false;
      callback && callback();
    }
  }, speed);
}

function fadeAudio(audio, targetVolume, duration = 2000) {
  const step = 50;
  const volumeStep = (targetVolume - audio.volume) / (duration / step);

  const fade = setInterval(() => {
    audio.volume = Math.min(
      1,
      Math.max(0, audio.volume + volumeStep)
    );

    if (
      (volumeStep > 0 && audio.volume >= targetVolume) ||
      (volumeStep < 0 && audio.volume <= targetVolume)
    ) {
      audio.volume = targetVolume;
      clearInterval(fade);
    }
  }, step);
}


function onBirthdayReached() {
  // Fade out birthday card
  birthdayCard.classList.remove("show");
  birthdayCard.style.opacity = "0";

  setTimeout(() => {
    birthdayCard.classList.add("hidden");
    showLifeStats();
  }, 1200);
}

// function showLifeStats() {
//   const stats = document.getElementById("lifeStats");
//   const credits = stats.querySelector(".credits");
//   stats.classList.remove("hidden");

//   requestAnimationFrame(() => {
//     requestAnimationFrame(() => {
//       credits.style.animation = "scrollCredits 60s linear forwards";
//     });
//   });

//   // Hide UI controls
//   const ui = document.getElementById("uiControls");
//   if (ui) ui.style.opacity = "0";

//   // Dim hearts
//   const rain = document.querySelector(".heart-rain");
//   if (rain) rain.style.opacity = "0.15";

//   // MUSIC TRANSITION
//   const creditsMusic = document.getElementById("creditsMusic");

//   if (bgMusic && creditsMusic) {
//     creditsMusic.volume = 0;
//     creditsMusic.play();

//     fadeAudio(bgMusic, 0, 2500);        // fade out main music
//     setTimeout(() => {bgMusic.pause();}, 2600);
//     fadeAudio(creditsMusic, 0.35, 3000); // fade in credits music
//   }
// }

function showLifeStats() {
  const stats = document.getElementById("lifeStats");
  const credits = stats.querySelector(".credits");

  stats.classList.remove("hidden");

  // Force paint first
  requestAnimationFrame(() => {
    startCreditsScroll(credits, 120); // 60 seconds duration
  });

  // Dim hearts
  const rain = document.querySelector(".heart-rain");
  if (rain) rain.style.opacity = "0.15";

  // Music transition
  const creditsMusic = document.getElementById("creditsMusic");

  if (bgMusic && creditsMusic) {
    creditsMusic.volume = 0;
    creditsMusic.play();

    fadeAudio(bgMusic, 0, 2500);
    setTimeout(() => { bgMusic.pause(); }, 2600);
    fadeAudio(creditsMusic, 0.35, 3000);
  }
}


// function startCreditsScroll(element, durationSeconds) {
//   const totalHeight = element.offsetHeight;
//   const containerHeight = window.innerHeight;

//   const startY = containerHeight;
//   const endY = -totalHeight;

//   const duration = durationSeconds * 1000;
//   const startTime = performance.now();

//   function animate(time) {
//     const elapsed = time - startTime;
//     const progress = Math.min(elapsed / duration, 1);

//     const currentY = startY + (endY - startY) * progress;
//     element.style.transform = `translateY(${currentY}px)`;

//     if (progress < 1) {
//       requestAnimationFrame(animate);
//     }
//   }

//   requestAnimationFrame(animate);
// }


let creditsAnimationFrame = null;

function startCreditsScroll(element, durationSeconds) {
  const totalHeight = element.offsetHeight;
  const containerHeight = window.innerHeight;

  const startY = containerHeight;
  const endY = -totalHeight;

  const duration = durationSeconds * 1000;
  const startTime = performance.now();

  const replayBtn = document.getElementById("replayCreditsBtn");
  replayBtn.classList.add("hidden");

  function animate(time) {
    const elapsed = time - startTime;
    const progress = Math.min(elapsed / duration, 1);

    const currentY = startY + (endY - startY) * progress;
    element.style.transform = `translateY(${currentY}px)`;

    if (progress < 1) {
      creditsAnimationFrame = requestAnimationFrame(animate);
    } else {
      // replayBtn.classList.remove("hidden"); // show button when done
      showFinalMessage();
    }
  }

  creditsAnimationFrame = requestAnimationFrame(animate);
}


const outroGifs = document.querySelectorAll(".outro-gif");
outroGifs.forEach(gif => {
  gif.style.left = Math.random() * 80 + "%";   // random horizontal position
  gif.style.top = Math.random() * 50 + "%";    // random vertical position
});



function startCredits() {
  // Show credits screen
  lifeStats.classList.remove("hidden");

  // Reset scroll position
  credits.style.transform = "translateY(100%)";

  // Force layout reset
  credits.getBoundingClientRect();

  // Animate credits upward
  credits.style.transition = "transform 60s linear";
  credits.style.transform = "translateY(-120%)";

  // Restart music
  creditsMusic.currentTime = 0;
  if (!userMutedMusic) {
    creditsMusic.play().catch(() => {});
  }

  // Show replay button after credits finish
  setTimeout(() => {
    replayCreditsBtn.classList.remove("hidden");
  }, 60000); // same as animation duration
}



function replayCredits() {
  // stop old animation
  if (creditsAnimationFrame) {
    cancelAnimationFrame(creditsAnimationFrame);
    creditsAnimationFrame = null;
  }

  // reset position
  credits.style.transform = "translateY(0)";

  // force layout reset
  credits.getBoundingClientRect();

  // restart scroll
  startCreditsScroll(credits, 180);

  // restart music
  creditsMusic.currentTime = 0;
  if (!userMutedMusic) {
    creditsMusic.play().catch(() => {});
  }
}


replayCreditsBtn.addEventListener("click", () => {
  replayCreditsBtn.classList.add("hidden");
  replayCredits();
});


function showFinalMessage() {
  const finalMsg = document.createElement("div");
  finalMsg.className = "final-message";
  finalMsg.innerHTML = `
    <h1>Happy 24th Birthday, Sajeeka 💖</h1>
    <p>Thank you for being you.</p>
    <button class="final-replay-btn">🔁 Watch Credits Again</button>
  `;

  document.body.appendChild(finalMsg);

  requestAnimationFrame(() => {
    finalMsg.classList.add("show");
  });

  // Replay click inside overlay
  finalMsg.querySelector(".final-replay-btn").addEventListener("click", () => {
    finalMsg.remove();      // remove overlay
    replayCredits();        // restart credits
  });
}

/* ================= VALLY AI CHAT ================= */

const vallyChatFab = document.getElementById("vallyChatFab");
const vallyChatFromOverlay = document.getElementById("vallyChatFromOverlay");
const vallyChatModal = document.getElementById("vallyChatModal");
const vallyChatClose = document.getElementById("vallyChatClose");
const vallyChatDownload = document.getElementById("vallyChatDownload");
const vallyChatAvatar = document.getElementById("vallyChatAvatar");
const vallyChatStatus = document.getElementById("vallyChatStatus");
const vallyChatMessages = document.getElementById("vallyChatMessages");
const vallyQuickPrompts = document.getElementById("vallyQuickPrompts");
const vallyChatForm = document.getElementById("vallyChatForm");
const vallyChatInput = document.getElementById("vallyChatInput");
const vallyChatSend = document.getElementById("vallyChatSend");

const VALLY_MOOD_IMAGES = {
  "exited": "images/vally/exited.webp",
  "happy jump": "images/vally/Happy jump.webp",
  "shy": "images/vally/shy.webp",
  "laughing shy": "images/vally/laughing shy.webp",
  "nerd explain": "images/vally/nerd explain.webp",
  "explain": "images/vally/explain.webp",
  "explain question": "images/vally/explain question.webp",
  "secret": "images/vally/secret.webp",
  "sad concern": "images/vally/sad concern.webp",
  "confused": "images/vally/confused.webp",
  "embearreced": "images/vally/embearreced.webp",
  "hands n hips": "images/vally/hands n hips.webp",
  "pointing": "images/vally/pointing.webp",
  "pointing up": "images/vally/pointing up.webp",
  "music": "images/vally/music.webp",
  "moon": "images/vally/moon.webp"
};

const vallyConversation = [];
let vallyChatInitialized = false;
let isVallyReplying = false;

function getVallySessionId() {
  const storageKey = "vally_chat_session_id";
  try {
    let id = sessionStorage.getItem(storageKey);
    if (!id) {
      id = `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
      sessionStorage.setItem(storageKey, id);
    }
    return id;
  } catch (e) {
    return `s_${Date.now().toString(36)}`;
  }
}

const vallySessionId = getVallySessionId();

function getVallyConfig() {
  return window.VALLY_CONFIG || {};
}

function setVallyMood(moodKey) {
  if (!vallyChatAvatar) return;
  const normalized = (moodKey || "").trim().toLowerCase();
  const src = VALLY_MOOD_IMAGES[normalized] || VALLY_MOOD_IMAGES["exited"];
  const cached = imageCache[src];
  vallyChatAvatar.src = cached ? cached.src : src;
}

function buildVallySystemPrompt() {
  const cfg = getVallyConfig();
  const recipient = cfg.recipientName || "Sajeeka";
  const creator = cfg.creatorName || "Nipuna";
  const feelings = (cfg.feelingsAboutSajeeka || []).map(f => `- ${f}`).join("\n");
  const memories = (cfg.sharedMemoriesAndDetails || []).map(m => `- ${m}`).join("\n");
  const points = (cfg.pointsAboutNipuna || []).map(p => `- ${p}`).join("\n");
  const rules = (cfg.personalityNotes || []).map(r => `- ${r}`).join("\n");
  const moodList = Object.keys(VALLY_MOOD_IMAGES).join(", ");

  return [
    `You are Vally, the warm, playful, living Valentine's Day greeting card created by ${creator} especially for ${recipient}.`,
    `You are talking directly to ${recipient} like a real, caring friend who genuinely knows and roots for ${creator}.`,
    "",
    `${creator}'s genuine deepest feelings for ${recipient}:`,
    feelings || `- ${creator} cares deeply about ${recipient}.`,
    "",
    "Shared context & card details you know:",
    memories || `- This card is for ${recipient}'s Valentine's Day and 24th birthday.`,
    "",
    `Good points about ${creator} you can share naturally when relevant:`,
    points || `- ${creator} put a lot of heart into creating you just for ${recipient}.`,
    "",
    "How to talk:",
    rules || "- Be warm, natural, concise (2-4 sentences), respectful, and never pushy.",
    `- Whenever ${recipient} asks about ${creator}, why he made this card, or how he feels, answer honestly and tenderly using his real feelings above without sounding scripted or overwhelming.`,
    "- Never invent fake real-life events that aren't in the context above.",
    "",
    `IMPORTANT FORMAT RULE: Start every reply with exactly one mood tag in brackets from this list: [${moodList}], e.g. [MOOD:shy] followed by your reply text.`
  ].join("\n");
}

function parseVallyMoodReply(rawReply) {
  const text = (rawReply || "").trim();
  const match = text.match(/^\[MOOD:([^\]]+)\]\s*/i);
  if (!match) {
    return { mood: "exited", text };
  }
  return {
    mood: match[1].trim().toLowerCase(),
    text: text.slice(match[0].length).trim()
  };
}

function appendChatMessage(role, text) {
  const msg = document.createElement("div");
  msg.className = `vally-msg ${role}`;
  msg.textContent = text;
  vallyChatMessages.appendChild(msg);
  vallyChatMessages.scrollTop = vallyChatMessages.scrollHeight;
  return msg;
}

function showVallyTypingIndicator() {
  const indicator = document.createElement("div");
  indicator.className = "vally-msg bot typing";
  indicator.innerHTML =
    '<span class="vally-typing-dot"></span><span class="vally-typing-dot"></span><span class="vally-typing-dot"></span>';
  vallyChatMessages.appendChild(indicator);
  vallyChatMessages.scrollTop = vallyChatMessages.scrollHeight;
  return indicator;
}

let loggedFallbackNotice = false;
let fallbackCycleIndex = 0;

function trySolveSimpleMath(text) {
  const cleaned = text
    .toLowerCase()
    .replace(/what('s| is)|calculate|equals|=|\?/g, " ")
    .replace(/\bplus\b/g, "+")
    .replace(/\bminus\b/g, "-")
    .replace(/\btimes\b|\bmultiplied by\b/g, "*")
    .replace(/\bdivided by\b/g, "/")
    .trim();

  const match = cleaned.match(/^(-?\d+(?:\.\d+)?)\s*([+\-*/x×÷])\s*(-?\d+(?:\.\d+)?)$/);
  if (!match) return null;

  const a = Number(match[1]);
  const op = match[2];
  const b = Number(match[3]);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;

  let result;
  if (op === "+") result = a + b;
  else if (op === "-") result = a - b;
  else if (op === "*" || op === "x" || op === "×") result = a * b;
  else if (op === "/" || op === "÷") {
    if (b === 0) return { expr: `${a} ÷ ${b}`, zeroDiv: true };
    result = a / b;
  }

  const formatted = Number.isInteger(result) ? String(result) : Number(result.toFixed(4)).toString();
  return { expr: `${a} ${op} ${b}`, result: formatted };
}

function buildLocalFallbackReply(userText) {
  if (!loggedFallbackNotice) {
    loggedFallbackNotice = true;
    console.info("Vally AI endpoint not configured yet in vally-config.js; using built-in offline responses.");
  }

  const cfg = getVallyConfig();
  const recipient = cfg.recipientName || "Sajeeka";
  const creator = cfg.creatorName || "Nipuna";
  const lower = userText.trim().toLowerCase();

  const math = trySolveSimpleMath(userText);
  if (math) {
    if (math.zeroDiv) {
      return `[MOOD:confused] Dividing by zero?! Even ${creator} told me my one brain cell shouldn't attempt that! 😵‍💫`;
    }
    return `[MOOD:nerd explain] Even with just one brain cell, I know ${math.expr} = ${math.result}! 🤓✨`;
  }

  if (/^(hi|hey|hello|heyy+|hola|yo|good morning|good afternoon|good evening|good night)\b/.test(lower)) {
    return `[MOOD:exited] Heyy ${recipient}! 😊 So happy you opened the chat—how's your day going so far?`;
  }

  if (/(how are you|how r u|how's it going|what's up|sup\b)/.test(lower)) {
    return `[MOOD:Happy jump] I'm doing awesome! My one little brain cell is buzzing with excitement just talking to you 😊 What's on your mind?`;
  }

  if (/(who are you|what are you|your name)/.test(lower)) {
    return `[MOOD:hands n hips] I'm Vally! The world's only talking Valentine's & birthday card, built by ${creator} especially for you 💌`;
  }

  if (/(my name|who am i)/.test(lower)) {
    return `[MOOD:pointing] You're ${recipient}, of course! And according to ${creator}, you have two very big brain cells—way smarter than me 😉`;
  }

  if (/(how old|my age|birthday|24)/.test(lower) && !/(secret|surprise|heart)/.test(lower)) {
    return `[MOOD:Happy jump] You're celebrating 24 amazing years! 🎂✨ And trust me, there's a whole hidden surprise on this page waiting for you too 😉`;
  }

  if (/(time|what day|today's date|date today)/.test(lower)) {
    const now = new Date();
    return `[MOOD:pointing up] Right now it's ${now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} on ${now.toLocaleDateString()}! ⏰`;
  }

  if (/(joke|funny|make me laugh)/.test(lower)) {
    return `[MOOD:laughing shy] Why did ${creator} only give me one brain cell? Because if I had two, I'd probably try to outsmart you—and nobody can do that! 😄✨`;
  }

  if (/(tired|exhausted|sleepy|long day|stressed|sad|down|upset|bad day)/.test(lower)) {
    return `[MOOD:sad concern] Aw, I'm really sorry you're feeling that way, ${recipient} 🫂 Please take a breather and be gentle with yourself today—${creator} genuinely cares about your peace and happiness.`;
  }

  if (/(happy|good|great|amazing|awesome|fine|okay|ok\b)/.test(lower) && lower.length < 40) {
    return `[MOOD:Happy jump] Yay, that makes me so happy to hear! 💖 Keep shining, ${recipient}!`;
  }

  if (/(thank|thanks|thx|ty\b)/.test(lower)) {
    return `[MOOD:shy] Aww, anytime ${recipient}! 💕 Seeing you smile is literally why I exist.`;
  }

  if (/(sigiriya|vr|elephant|work|job)/.test(lower)) {
    return `[MOOD:exited] Oh I know about Sigiriya VR and spotting elephants from a distance! 🐘🌅 You work so hard explaining headsets with a smile even on tired days.`;
  }

  if (/(secret|surprise|heart)/.test(lower)) {
    return `[MOOD:secret] Pssst… keep an eye on the falling red hearts ❤️ Try tapping 24 of them—there's a birthday surprise waiting for you! 🎁`;
  }

  if (/(feel|love|like me|think about me|care|why.*card|why.*make|nipuna|creator)/.test(lower)) {
    return `[MOOD:shy] Honestly? ${creator} cares about you deeply and wanted you to feel truly valued and never forgotten 💖 He spent hours coding every detail of me just to put a smile on your face.`;
  }

  if (/(bye|see you|gtg|goodnight|talk later)/.test(lower)) {
    return `[MOOD:laughing shy] Bye for now, ${recipient}! 💖 Come back and tap my chat button anytime you feel like talking.`;
  }

  const conversationalReplies = [
    `[MOOD:explain] Hmm, my one brain cell is thinking about "${userText.trim()}"! Tell me a little more about what you mean? 😊`,
    `[MOOD:laughing shy] Haha, I love how random and real you are! What else is on your mind today, ${recipient}? ✨`,
    `[MOOD:pointing up] Wait—that's actually a fun thought! Speaking of thoughts, have you asked me what ${creator} really thinks about you yet? 😉`,
    `[MOOD:confused] Ooh, you're testing my single brain cell aren't you? 😅 Try asking me a math question, a joke, or anything about ${creator}!`
  ];
  const reply = conversationalReplies[fallbackCycleIndex % conversationalReplies.length];
  fallbackCycleIndex++;
  return reply;
}

async function callConfiguredEndpoint(endpoint, systemPrompt, history) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      sessionId: vallySessionId,
      systemPrompt,
      messages: history
    })
  });

  if (!response.ok) {
    throw new Error(`Proxy error (${response.status})`);
  }

  const data = await response.json();
  if (typeof data.reply === "string" && data.reply.trim()) {
    return data.reply;
  }
  if (data.choices?.[0]?.message?.content) {
    return data.choices[0].message.content;
  }
  if (data.candidates?.[0]?.content?.parts?.[0]?.text) {
    return data.candidates[0].content.parts[0].text;
  }
  throw new Error("Unexpected response format from chat endpoint");
}

function toGeminiContents(history) {
  const contents = [];
  for (const m of history) {
    const role = m.role === "assistant" ? "model" : "user";
    const text = String(m.content || "").trim();
    if (!text) continue;
    if (contents.length === 0 && role !== "user") continue;
    const last = contents[contents.length - 1];
    if (last && last.role === role) {
      last.parts.push({ text });
    } else {
      contents.push({ role, parts: [{ text }] });
    }
  }
  return contents;
}

async function callLocalTestProvider(localTest, systemPrompt, history) {
  const model = localTest.model || "gemini-3.5-flash-lite";

  if (localTest.provider === "openai") {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${localTest.apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          ...history.map(m => ({
            role: m.role === "assistant" ? "assistant" : "user",
            content: m.content
          }))
        ]
      })
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData?.error?.message || `OpenAI error (${res.status})`);
    }
    const data = await res.json();
    return data.choices?.[0]?.message?.content || "";
  }

  // Default: Gemini REST API for local testing
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(localTest.apiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: toGeminiContents(history)
    })
  });
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}));
    throw new Error(errData?.error?.message || `Gemini error (${res.status})`);
  }
  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

async function requestVallyReply(userMessage) {
  const cfg = getVallyConfig();
  const systemPrompt = buildVallySystemPrompt();
  const recentHistory = vallyConversation.slice(-16);

  if (cfg.endpoint && cfg.endpoint.trim()) {
    return await callConfiguredEndpoint(cfg.endpoint.trim(), systemPrompt, recentHistory);
  }

  if (cfg.localTest?.apiKey && cfg.localTest.apiKey.trim()) {
    return await callLocalTestProvider(cfg.localTest, systemPrompt, recentHistory);
  }

  return buildLocalFallbackReply(userMessage);
}

async function sendMessageToVally(rawText) {
  const text = (rawText || "").trim();
  if (!text || isVallyReplying) return;

  isVallyReplying = true;
  vallyChatSend.disabled = true;
  vallyChatInput.value = "";
  vallyChatStatus.textContent = "Thinking… 💭";

  appendChatMessage("user", text);
  vallyConversation.push({ role: "user", content: text, timestamp: new Date().toISOString() });

  const typingEl = showVallyTypingIndicator();

  try {
    const rawReply = await requestVallyReply(text);
    const parsed = parseVallyMoodReply(rawReply);
    typingEl.remove();

    const replyText = parsed.text || "My one brain cell blinked! Can you ask me that again? 😅";
    setVallyMood(parsed.mood);
    appendChatMessage("bot", replyText);
    vallyConversation.push({ role: "assistant", content: replyText, timestamp: new Date().toISOString() });
    vallyChatStatus.textContent = "Your talking Valentine's card";
  } catch (err) {
    console.error("Vally chat error:", err);
    if (vallyConversation.length && vallyConversation[vallyConversation.length - 1].role === "user") {
      vallyConversation.pop();
    }
    typingEl.remove();
    setVallyMood("sad concern");
    const fallback = "Oops, my one brain cell lost connection for a second 😅 Try asking me again in a moment!";
    appendChatMessage("bot", fallback);
    vallyChatStatus.textContent = "Connection hiccup — try again";
  } finally {
    isVallyReplying = false;
    vallyChatSend.disabled = false;
    vallyChatInput.focus();
  }
}

function formatVallyChatTranscript() {
  const cfg = getVallyConfig();
  const recipient = cfg.recipientName || "Sajeeka";
  const lines = [
    `Vally & ${recipient} Chat Transcript`,
    `Session: ${vallySessionId}`,
    `Exported: ${new Date().toLocaleString()}`,
    "========================================",
    ""
  ];

  for (const entry of vallyConversation) {
    const speaker = entry.role === "user" ? recipient : "Vally";
    const time = entry.timestamp ? new Date(entry.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
    lines.push(`[${time}] ${speaker}: ${entry.content}`);
  }

  return lines.join("\n");
}

function downloadVallyChatTxt() {
  const content = formatVallyChatTranscript();
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `vally-chat-${new Date().toISOString().slice(0, 10)}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return content;
}

window.downloadVallyChatTxt = downloadVallyChatTxt;

function openVallyChat() {
  startBackgroundMusic();
  vallyChatModal.classList.remove("hidden");

  const cfg = getVallyConfig();
  if (vallyChatDownload) {
    vallyChatDownload.classList.toggle("hidden", !cfg.showChatDownloadButton);
  }

  if (!vallyChatInitialized) {
    vallyChatInitialized = true;
    const welcome =
      cfg.welcomeMessage ||
      "Hey Sajeeka! 💕 Ask me anything—I'm here to chat like a normal person!";
    setVallyMood("exited");
    appendChatMessage("bot", welcome);
    vallyConversation.push({ role: "assistant", content: welcome, timestamp: new Date().toISOString() });
  }

  setTimeout(() => vallyChatInput?.focus(), 60);
}

function closeVallyChat() {
  vallyChatModal.classList.add("hidden");
}

vallyChatFab?.addEventListener("click", (e) => {
  e.stopPropagation();
  openVallyChat();
});

vallyChatFromOverlay?.addEventListener("click", (e) => {
  e.stopPropagation();
  openVallyChat();
});

vallyChatClose?.addEventListener("click", (e) => {
  e.stopPropagation();
  closeVallyChat();
});

vallyChatDownload?.addEventListener("click", (e) => {
  e.stopPropagation();
  downloadVallyChatTxt();
});

vallyChatModal?.addEventListener("click", (e) => {
  e.stopPropagation();
  if (e.target === vallyChatModal) {
    closeVallyChat();
  }
});

vallyChatForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  e.stopPropagation();
  sendMessageToVally(vallyChatInput.value);
});

vallyQuickPrompts?.addEventListener("click", (e) => {
  const chip = e.target.closest(".vally-chip");
  if (!chip) return;
  e.stopPropagation();
  const prompt = chip.getAttribute("data-prompt");
  if (prompt) {
    sendMessageToVally(prompt);
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !vallyChatModal.classList.contains("hidden")) {
    closeVallyChat();
  }
});
