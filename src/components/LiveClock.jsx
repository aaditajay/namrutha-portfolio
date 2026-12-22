import { useEffect, useState } from 'react';

const formatTime = () =>
  new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const LiveClock = () => {
  const [currentTime, setCurrentTime] = useState(formatTime);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(formatTime()), 60000);
    return () => clearInterval(timer);
  }, []);

  return <span className="label">{currentTime}</span>;
};

export default LiveClock;
