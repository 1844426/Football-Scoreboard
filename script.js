// Game State Variables
let strikerScore = 0;
let keeperScore = 0;
let winningScore = 10; // null = No Limit
let isCooldown = false;

let timerDurationSeconds = 0; // 0 = No Timer
let timerInterval = null;

let countdownSeconds = 0; // 0 = No Countdown

// Audio Instances
let cheeringAudio = null;
let fireworksAudio = null;

// DOM Elements
const mainContainer = document.getElementById('main-container');
const page1 = document.getElementById('page-1');
const page2 = document.getElementById('page-2');
const pageTargetScore = document.getElementById('page-target-score');
const pageTimerSetup = document.getElementById('page-timer-setup');
const pageCountdownSetup = document.getElementById('page-countdown-setup');
const pageCountdownActive = document.getElementById('page-countdown-active');
const page3 = document.getElementById('page-3');
const page4 = document.getElementById('page-4');

const strikerInput = document.getElementById('striker-name');
const keeperInput = document.getElementById('keeper-name');
const targetScoreInput = document.getElementById('target-score-input');
const timerInput = document.getElementById('timer-input');
const countdownInput = document.getElementById('countdown-input');

const strikerDisplayTitle = document.getElementById('striker-display-title');
const keeperDisplayTitle = document.getElementById('keeper-display-title');
const strikerScoreDisplay = document.getElementById('striker-score');
const keeperScoreDisplay = document.getElementById('keeper-score');
const statusBadge = document.getElementById('status-badge');
const matchInfoSummary = document.getElementById('match-info-summary');
const timerDisplay = document.getElementById('timer-display');
const countdownNumberDisplay = document.getElementById('countdown-number');

const winnerCrown = document.getElementById('winner-crown');
const winnerTitle = document.getElementById('winner-title');
const winnerPosition = document.getElementById('winner-position');

const btnToStep2 = document.getElementById('btn-to-step2');
const btnToStep3 = document.getElementById('btn-to-step3');
const btnToTimer = document.getElementById('btn-to-timer');
const btnNoLimit = document.getElementById('btn-no-limit');

const btnToCountdown = document.getElementById('btn-to-countdown');
const btnNoTimer = document.getElementById('btn-no-timer');

const startMatchBtn = document.getElementById('start-match-btn');
const btnNoCountdown = document.getElementById('btn-no-countdown');

// Back Buttons
const btnBackTo1 = document.getElementById('btn-back-to-1');
const btnBackTo2 = document.getElementById('btn-back-to-2');
const btnBackToTarget = document.getElementById('btn-back-to-target');
const btnBackToTimer = document.getElementById('btn-back-to-timer');
const btnBackFromMatch = document.getElementById('btn-back-from-match');

const switchPositionsBtn = document.getElementById('switch-positions-btn');
const newGameBtn = document.getElementById('new-game-btn');

const manualGoalBtn = document.getElementById('manual-goal-btn');
const manualSaveBtn = document.getElementById('manual-save-btn');

// Web Speech API Initialization
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

if (SpeechRecognition) {
  const recognition = new SpeechRecognition();
  
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.maxAlternatives = 1;
  recognition.lang = 'en-US';

  async function enableHighSensitivityMic() {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true }
        });
      }
    } catch (err) {
      console.warn("Mic warning:", err);
    }
  }

  const goalMatches = ['goal', 'gole', 'gold', 'go', 'gal', 'gull', 'score'];
  const saveMatches = ['save', 'saves', 'safe', 'saved', 'same', 'sev'];

  recognition.onresult = (event) => {
    if (isCooldown || !page4.classList.contains('hidden')) return;

    let transcriptText = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      transcriptText += ' ' + event.results[i][0].transcript.toLowerCase();
    }

    const cleanText = transcriptText.replace(/[!.,?]/g, '').trim();
    if (!cleanText) return;

    const deStretched = cleanText.replace(/(.)\1+/g, '$1');

    const heardGoal = goalMatches.some(word => cleanText.includes(word) || deStretched.includes(word));
    const heardSave = saveMatches.some(word => cleanText.includes(word) || deStretched.includes(word));

    if (heardGoal) triggerScore('striker');
    else if (heardSave) triggerScore('keeper');
  };

  function triggerScore(player) {
    if (isCooldown) return;
    isCooldown = true;

    if (player === 'striker') {
      strikerScore++;
      strikerScoreDisplay.textContent = strikerScore;
      if (winningScore !== null && strikerScore >= winningScore) {
        handleWin(strikerInput.value.trim(), "Striker");
        return;
      }
    } else if (player === 'keeper') {
      keeperScore++;
      keeperScoreDisplay.textContent = keeperScore;
      if (winningScore !== null && keeperScore >= winningScore) {
        handleWin(keeperInput.value.trim(), "Goalkeeper");
        return;
      }
    }

    setTimeout(() => { isCooldown = false; }, 800);
  }

  // MANUAL BUTTON CLICKS
  manualGoalBtn.addEventListener('click', (e) => {
    if (e) e.preventDefault();
    isCooldown = false;
    strikerScore++;
    strikerScoreDisplay.textContent = strikerScore;
    if (winningScore !== null && strikerScore >= winningScore) {
      handleWin(strikerInput.value.trim(), "Striker");
    }
  });

  manualSaveBtn.addEventListener('click', (e) => {
    if (e) e.preventDefault();
    isCooldown = false;
    keeperScore++;
    keeperScoreDisplay.textContent = keeperScore;
    if (winningScore !== null && keeperScore >= winningScore) {
      handleWin(keeperInput.value.trim(), "Goalkeeper");
    }
  });

  // KEYBOARD CONTROLS (ENTER FLOWS THROUGH ALL STEPS)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      if (!page1.classList.contains('hidden')) { e.preventDefault(); btnToStep2.click(); return; }
      if (!page2.classList.contains('hidden')) { e.preventDefault(); btnToStep3.click(); return; }
      if (!pageTargetScore.classList.contains('hidden')) { e.preventDefault(); btnToTimer.click(); return; }
      if (!pageTimerSetup.classList.contains('hidden')) { e.preventDefault(); btnToCountdown.click(); return; }
      if (!pageCountdownSetup.classList.contains('hidden')) { e.preventDefault(); startMatchBtn.click(); return; }
    }

    if (!page3.classList.contains('hidden')) {
      if (e.code === 'Space') {
        e.preventDefault();
        manualGoalBtn.click();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        manualSaveBtn.click();
      }
    }
  });

  // PLAY AUDIO: CHEERING & FIREWORKS
  function playWinSound() {
    stopWinSound();
    try {
      cheeringAudio = new Audio('cheer.mp3');
      fireworksAudio = new Audio('fireworks.mp3');

      cheeringAudio.loop = false;
      fireworksAudio.loop = false;

      cheeringAudio.play().catch(e => console.warn("Audio blocked:", e));
      fireworksAudio.play().catch(e => console.warn("Audio blocked:", e));

      setTimeout(() => {
        stopWinSound();
      }, 3500);

    } catch (e) {
      console.warn("Audio error:", e);
    }
  }

  function stopWinSound() {
    if (cheeringAudio) {
      cheeringAudio.pause();
      cheeringAudio.currentTime = 0;
    }
    if (fireworksAudio) {
      fireworksAudio.pause();
      fireworksAudio.currentTime = 0;
    }
  }

  // RING BELL 3 TIMES WHEN TIMER ENDS
  function ringTimerBell() {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      
      [0, 600, 1200].forEach((delay) => {
        setTimeout(() => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          
          osc.type = 'sine';
          osc.frequency.setValueAtTime(880, audioCtx.currentTime);
          
          gain.gain.setValueAtTime(0.5, audioCtx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
          
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          
          osc.start();
          osc.stop(audioCtx.currentTime + 0.4);
        }, delay);
      });
    } catch(e) {
      console.warn("Timer bell error:", e);
    }
  }

  // TRIGGER WIN SCREEN
  function handleWin(winnerName, positionRole) {
    if (timerInterval) clearInterval(timerInterval);
    try { recognition.stop(); } catch(e) {}

    page3.classList.add('hidden');
    page4.classList.remove('hidden');
    mainContainer.classList.remove('wide');
    newGameBtn.classList.add('hidden');
    
    if (winnerName) {
      winnerCrown.classList.remove('hidden');
      winnerTitle.textContent = `${winnerName} won!`;
      winnerPosition.textContent = `Position: ${positionRole}`;
    } else {
      winnerCrown.classList.add('hidden');
      winnerTitle.textContent = "Time's Up! Draw Match";
      winnerPosition.textContent = `Final Score: ${strikerScore} - ${keeperScore}`;
    }

    playWinSound();

    const duration = 3500;
    const end = Date.now() + duration;

    const confettiInterval = setInterval(() => {
      if (Date.now() > end) {
        clearInterval(confettiInterval);
        newGameBtn.classList.remove('hidden');
        return;
      }

      if (typeof confetti === 'function') {
        confetti({ startVelocity: 30, spread: 360, ticks: 60, origin: { x: Math.random(), y: Math.random() - 0.2 } });
      }
    }, 250);
  }

  recognition.onend = () => {
    if (!page3.classList.contains('hidden')) {
      try { recognition.start(); } catch (e) {}
    }
  };

  // SETUP FLOW NAVIGATION LISTENERS
  btnToStep2.addEventListener('click', () => {
    if (!strikerInput.value.trim()) return alert("Please enter Striker name");
    page1.classList.add('hidden');
    page2.classList.remove('hidden');
    keeperInput.focus();
  });

  btnToStep3.addEventListener('click', () => {
    if (!keeperInput.value.trim()) return alert("Please enter Goalkeeper name");
    page2.classList.add('hidden');
    pageTargetScore.classList.remove('hidden');
    targetScoreInput.focus();
  });

  btnToTimer.addEventListener('click', () => {
    const val = parseInt(targetScoreInput.value);
    if (isNaN(val) || val < 10) return alert("Target score must be 10 or higher!");
    winningScore = val;
    goToTimerSetup();
  });

  btnNoLimit.addEventListener('click', () => {
    winningScore = null;
    goToTimerSetup();
  });

  function goToTimerSetup() {
    pageTargetScore.classList.add('hidden');
    pageTimerSetup.classList.remove('hidden');
    timerInput.focus();
  }

  btnToCountdown.addEventListener('click', () => {
    const val = parseInt(timerInput.value);
    if (isNaN(val) || val < 1 || val > 15) return alert("Timer limit must be between 1 and 15 minutes!");
    timerDurationSeconds = val * 60;
    goToCountdownSetup();
  });

  btnNoTimer.addEventListener('click', () => {
    timerDurationSeconds = 0;
    goToCountdownSetup();
  });

  function goToCountdownSetup() {
    pageTimerSetup.classList.add('hidden');
    pageCountdownSetup.classList.remove('hidden');
    countdownInput.focus();
  }

  startMatchBtn.addEventListener('click', () => {
    const val = parseInt(countdownInput.value);
    if (isNaN(val) || val < 1 || val > 20) return alert("Countdown must be between 1 and 20 seconds!");
    countdownSeconds = val;
    beginMatchSequence();
  });

  btnNoCountdown.addEventListener('click', () => {
    countdownSeconds = 0;
    beginMatchSequence();
  });

  // BACK BUTTON ACTIONS
  btnBackTo1.addEventListener('click', () => {
    page2.classList.add('hidden');
    page1.classList.remove('hidden');
    strikerInput.focus();
  });

  btnBackTo2.addEventListener('click', () => {
    pageTargetScore.classList.add('hidden');
    page2.classList.remove('hidden');
    keeperInput.focus();
  });

  btnBackToTarget.addEventListener('click', () => {
    pageTimerSetup.classList.add('hidden');
    pageTargetScore.classList.remove('hidden');
    targetScoreInput.focus();
  });

  btnBackToTimer.addEventListener('click', () => {
    pageCountdownSetup.classList.add('hidden');
    pageTimerSetup.classList.remove('hidden');
    timerInput.focus();
  });

  btnBackFromMatch.addEventListener('click', () => {
    if (timerInterval) clearInterval(timerInterval);
    try { recognition.stop(); } catch(e) {}
    page3.classList.add('hidden');
    mainContainer.classList.remove('wide');
    pageCountdownSetup.classList.remove('hidden');
    countdownInput.focus();
  });

  // BEGIN MATCH LOGIC
  function beginMatchSequence() {
    pageCountdownSetup.classList.add('hidden');

    if (countdownSeconds > 0) {
      pageCountdownActive.classList.remove('hidden');
      
      let currentCd = countdownSeconds;
      countdownNumberDisplay.textContent = currentCd;

      const cdInterval = setInterval(() => {
        currentCd--;
        if (currentCd > 0) {
          countdownNumberDisplay.textContent = currentCd;
        } else {
          clearInterval(cdInterval);
          pageCountdownActive.classList.add('hidden');
          launchActiveMatch();
        }
      }, 1000);
    } else {
      launchActiveMatch();
    }
  }

  // LAUNCH ACTIVE MATCH
  async function launchActiveMatch() {
    page3.classList.remove('hidden');
    mainContainer.classList.add('wide');

    strikerDisplayTitle.textContent = `${strikerInput.value.trim()} (Striker)`;
    keeperDisplayTitle.textContent = `${keeperInput.value.trim()} (Goalkeeper)`;

    let limitText = winningScore !== null ? `First to ${winningScore} Wins` : "No Limit";
    statusBadge.textContent = `Match Active (${limitText})`;

    // UPDATE DESCRIPTION SUMMARY
    let timerText = timerDurationSeconds > 0 ? `${timerDurationSeconds / 60} min` : 'None';
    let countdownText = countdownSeconds > 0 ? `${countdownSeconds}s` : 'None';
    let limitDescText = winningScore !== null ? `First to ${winningScore}` : 'No Limit';
    matchInfoSummary.textContent = `Timer: ${timerText} | Countdown: ${countdownText} | Limit: ${limitDescText}`;

    // TIMER DISPLAY & COUNTDOWN
    if (timerDurationSeconds > 0) {
      timerDisplay.classList.remove('hidden');
      updateTimerUI(timerDurationSeconds);

      let timeLeft = timerDurationSeconds;
      timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerUI(timeLeft);

        if (timeLeft <= 0) {
          clearInterval(timerInterval);
          ringTimerBell();
          
          if (strikerScore > keeperScore) handleWin(strikerInput.value.trim(), "Striker");
          else if (keeperScore > strikerScore) handleWin(keeperInput.value.trim(), "Goalkeeper");
          else handleWin(null, null);
        }
      }, 1000);
    } else {
      timerDisplay.classList.add('hidden');
    }

    await enableHighSensitivityMic();
    try { recognition.start(); } catch (e) {}
  }

  function updateTimerUI(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    timerDisplay.textContent = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }

  // FULL RESET GAME (STARTS FROM STEP 1)
  function resetGame() {
    if (timerInterval) clearInterval(timerInterval);
    stopWinSound();

    strikerScore = 0;
    keeperScore = 0;
    isCooldown = false;

    strikerInput.value = "";
    keeperInput.value = "";
    targetScoreInput.value = "10";
    timerInput.value = "10";
    countdownInput.value = "5";

    strikerScoreDisplay.textContent = "0";
    keeperScoreDisplay.textContent = "0";

    try { recognition.stop(); } catch (e) {}

    mainContainer.classList.remove('wide');
    page3.classList.add('hidden');
    page4.classList.add('hidden');
    pageTargetScore.classList.add('hidden');
    pageTimerSetup.classList.add('hidden');
    pageCountdownSetup.classList.add('hidden');
    pageCountdownActive.classList.add('hidden');
    
    page1.classList.remove('hidden');
    strikerInput.focus();
  }

  // RESTART MATCH NOW DOES A COMPLETE RESET FROM THE BEGINNING
  switchPositionsBtn.addEventListener('click', resetGame);
  newGameBtn.addEventListener('click', resetGame);

} else {
  alert("Please use Google Chrome or Microsoft Edge for voice recognition!");
}