// Read URL params
const params = new URLSearchParams(window.location.search);
const name = params.get("name") || "Friend";
let candleCount = parseInt(params.get("candles")) || 4;
candleCount = Math.min(Math.max(candleCount, 1), 30);

const birthdayText = document.getElementById("birthdayText");
birthdayText.innerHTML = `
  <div id="mainTitle">ايامج سعيدة امنة </div>
  <div id="subTitle">كل عام وانت بخيررر.</div>
`;

const cake = document.getElementById("cake");

const colors = ["green-candle", "purple-candle", "blue-candle", "yellow-candle"];
const CAKE_VISUAL_WIDTH = 35;

function createCandles(count) {
  cake.innerHTML = "";
  const CANDLE_VISUAL_WIDTH = 2;
  const candlesPerRow = 6;
  const shiftAmount = 4;

  for (let i = 0; i < count; i++) {
    const candle = document.createElement("div");
    candle.classList.add("candle");
    candle.classList.add(colors[Math.floor(Math.random() * colors.length)]);

    const row = Math.floor(i / candlesPerRow);
    const col = i % candlesPerRow;
    const totalCandlesInRow = Math.min(candlesPerRow, count - row * candlesPerRow);
    const rowSpacing = CAKE_VISUAL_WIDTH / (totalCandlesInRow + 1);
    const leftBase = rowSpacing * (col + 1) - CANDLE_VISUAL_WIDTH / 2 + 5;
    const rowShift = row % 2 === 0 ? 0 : shiftAmount;

    candle.style.position = "absolute";
    candle.style.top = `${10 + row * 3}px`;
    candle.style.left = `${leftBase - rowShift + 4}px`;

    cake.appendChild(candle);
  }
}

createCandles(candleCount);

function blowOutCandles() {
  const candles = document.querySelectorAll(".candle");
  candles.forEach((candle) => {
    const delay = Math.random() * 1000;
    setTimeout(() => {
      colors.forEach((color) => {
        if (candle.classList.contains(color)) candle.classList.add("blown");
      });
    }, delay);
  });

  setTimeout(() => {
    document.getElementById("subTitle").textContent =
      "Yayy! Wishing you the happiest birthday ever!! 🎉";
  }, 1200);
}

// === Mic detection — RMS-based, gesture-bound, calibrated ===
let blown = false;

async function startMicDetection() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const audioContext = new (window.AudioContext || window.webkitAudioContext)();
  if (audioContext.state === "suspended") await audioContext.resume();

  const source = audioContext.createMediaStreamSource(stream);
  const analyser = audioContext.createAnalyser();
  analyser.fftSize = 1024;
  source.connect(analyser);

  const dataArray = new Uint8Array(analyser.fftSize);
  let baselineRMS = null;
  let calibrationSamples = [];
  const CALIBRATION_FRAMES = 40;
  const BLOW_MULTIPLIER = 2.2;
  const MIN_ABSOLUTE_RMS = 25;

  function getRMS() {
    analyser.getByteTimeDomainData(dataArray);
    let sumSquares = 0;
    for (let i = 0; i < dataArray.length; i++) {
      const n = dataArray[i] - 128;
      sumSquares += n * n;
    }
    return Math.sqrt(sumSquares / dataArray.length);
  }

  function detectBlow() {
    if (blown) return;
    const rms = getRMS();

    if (baselineRMS === null) {
      calibrationSamples.push(rms);
      if (calibrationSamples.length >= CALIBRATION_FRAMES) {
        baselineRMS = Math.max(
          calibrationSamples.reduce((a, b) => a + b, 0) / calibrationSamples.length,
          5
        );
      }
      requestAnimationFrame(detectBlow);
      return;
    }

    const threshold = Math.max(baselineRMS * BLOW_MULTIPLIER, MIN_ABSOLUTE_RMS);
    if (rms > threshold) {
      blown = true;
      blowOutCandles();
      return;
    }
    requestAnimationFrame(detectBlow);
  }
}  
