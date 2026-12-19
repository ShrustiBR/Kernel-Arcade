const path = require('path');
module.exports = {
  content: [path.join(__dirname, 'index.html'), path.join(__dirname, 'src/**/*.{js,jsx}')],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)', panel: 'var(--panel)', panel2: 'var(--panel2)', line: 'var(--line)', rail: 'var(--rail)',
        ink: 'var(--ink)', shadow: 'var(--shadow)',
        ochre: '#D4A359', terra: '#B85D43', sage: '#6E8B6B', clay: '#A67B5B', rose: '#9E6B6B'
      },
      fontFamily: { arcade: ['"Press Start 2P"', 'monospace'], body: ['VT323', 'monospace'] }
    }
  },
  plugins: []
};
