import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const TimerBanner = ({ expiresAt, productId, mode }) => {
  const [timeLeft, setTimeLeft] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const calculateTime = () => {
      const difference = new Date(expiresAt) - new Date();
      if (difference <= 0) {
        setTimeLeft(0);
        return;
      }
      setTimeLeft(difference);
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  useEffect(() => {
    if (timeLeft === 0) {
      toast.error('Offer expired! Returning to product page.');
      navigate(`/products/${productId}`);
    }
  }, [timeLeft]);

  if (timeLeft === null) return null;

  const minutes = Math.floor((timeLeft / 1000 / 60) % 60);
  const seconds = Math.floor((timeLeft / 1000) % 60);

  const getStyles = () => {
    if (timeLeft > 180000) {
      return {
        container: 'bg-emerald-50 border border-emerald-200',
        text: 'text-emerald-700',
        icon: 'text-emerald-500',
        animate: '',
      };
    }
    if (timeLeft > 60000) {
      return {
        container: 'bg-amber-50 border border-amber-200',
        text: 'text-amber-700',
        icon: 'text-amber-500',
        animate: '',
      };
    }
    return {
      container: 'bg-red-50 border border-red-200 animate-pulse',
      text: 'text-red-700',
      icon: 'text-red-500',
      animate: 'animate-pulse',
    };
  };

  if (mode === 'inline') {
    return (
      <span>
        {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
      </span>
    );
  }

  const styles = getStyles();

  return (
    <div className={`rounded-xl px-4 py-3 flex items-center justify-between mt-4 ${styles.container}`}>
      <div className="flex items-center gap-2">
        <Clock size={16} className={styles.icon} />
        <div>
          <p className={`text-xs font-medium ${styles.text}`}>Offer expires in</p>
        </div>
      </div>
      <span className={`text-xl font-bold font-mono ${styles.text}`}>
        {minutes.toString().padStart(2, '0')}:{seconds.toString().padStart(2, '0')}
      </span>
    </div>
  );
};

export default TimerBanner;
