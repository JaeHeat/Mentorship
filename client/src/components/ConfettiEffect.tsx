import confetti from 'canvas-confetti';

export function triggerConfetti(type: 'celebration' | 'quiz' | 'certificate' = 'celebration') {
  const duration = 3000;
  const end = Date.now() + duration;

  const colors = ['#FF8C00', '#FFA500', '#4169E1', '#00D4AA'];

  function frame() {
    confetti({
      particleCount: type === 'certificate' ? 5 : 2,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: colors,
    });
    confetti({
      particleCount: type === 'certificate' ? 5 : 2,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: colors,
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  }

  frame();
}

export function triggerQuizConfetti() {
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#FF8C00', '#FFA500', '#4169E1'],
  });
}
