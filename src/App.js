import { useState, useEffect } from "react";
import "./App.css";

const MODES = {
  pomodoro: { label: "Focus", minutes: 25 },
  short:    { label: "Short break", minutes: 5 },
  long:     { label: "Long break", minutes: 15 },
};

export default function App() {
  const [mode, setMode] = useState("pomodoro");
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessions, setSessions] = useState(0);

  const totalSeconds = MODES[mode].minutes * 60;

  // KEY CONCEPT: useEffect cleanup stops the timer when component unmounts
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setIsRunning(false);
          if (mode === "pomodoro") setSessions((s) => s + 1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval); // cleanup!
  }, [isRunning, mode]);

  const handleModeChange = (newMode) => {
    setMode(newMode);
    setIsRunning(false);
    setSecondsLeft(MODES[newMode].minutes * 60);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(MODES[mode].minutes * 60);
  };

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const display = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  // Progress ring math
  const radius = 100;
  const circumference = 2 * Math.PI * radius; // ~628
  const progress = (totalSeconds - secondsLeft) / totalSeconds;
  const dashOffset = circumference * (1 - progress);

  return (
    <div className="app">
      <h1>Pomodoro Timer</h1>

      {/* Mode selector */}
      <div className="mode-tabs">
        {Object.entries(MODES).map(([key, val]) => (
          <button
            key={key}
            className={mode === key ? "tab active" : "tab"}
            onClick={() => handleModeChange(key)}
          >
            {val.label}
          </button>
        ))}
      </div>

      {/* SVG progress ring */}
      <div className="ring-container">
        <svg width="240" height="240" viewBox="0 0 240 240">
          <circle cx="120" cy="120" r={radius}
            fill="none" stroke="#e5e7eb" strokeWidth="8"/>
          <circle cx="120" cy="120" r={radius}
            fill="none" stroke="#ef4444" strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%",
                     transition: "stroke-dashoffset 0.5s ease" }}/>
        </svg>
        <div className="time-label">
          <span className="time">{display}</span>
          <span className="mode-name">{MODES[mode].label}</span>
        </div>
      </div>

      {/* Controls */}
      <div className="controls">
        <button className="btn-start" onClick={() => setIsRunning(!isRunning)}>
          {isRunning ? "Pause" : secondsLeft < totalSeconds ? "Resume" : "Start"}
        </button>
        <button className="btn-reset" onClick={handleReset}>Reset</button>
      </div>

      {/* Session dots */}
      <div className="session-dots">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={i < sessions % 4 ? "dot done" : "dot"} />
        ))}
      </div>
      <p className="session-count">{sessions} sessions completed</p>
    </div>
  );
}