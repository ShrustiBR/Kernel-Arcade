// The nine game modes of the floor. `id` / `algos[].id` are the exact values the game page and server understand.
export const MODES = [
  { id: 'scheduler', name: 'CPU SCHEDULING', blurb: 'Pick who runs next', algos: [['fcfs', 'FCFS'], ['sjf', 'SJF'], ['rr', 'ROUND ROBIN'], ['priority', 'PRIORITY']] },
  { id: 'memory', name: 'PAGE REPLACEMENT', blurb: 'Hit, miss, or evict', algos: [['fifo', 'FIFO'], ['lru', 'LRU'], ['optimal', 'OPTIMAL'], ['clock', 'CLOCK']] },
  { id: 'disk', name: 'DISK SCHEDULING', blurb: 'Move the head', algos: [['fcfs', 'FCFS'], ['sstf', 'SSTF'], ['scan', 'SCAN']] },
  { id: 'alloc', name: 'MEMORY ALLOCATION', blurb: 'Choose the hole', algos: [['first', 'FIRST FIT'], ['best', 'BEST FIT'], ['worst', 'WORST FIT']] },
  { id: 'deadlock', name: 'DEADLOCK', blurb: "Banker's algorithm", algos: [['avoidance', "BANKER'S"]] },
  { id: 'vm', name: 'VIRTUAL MEMORY', blurb: 'Demand paging faults', algos: [['fifo', 'DEMAND PAGING']] },
  { id: 'fs', name: 'FILE SYSTEM', blurb: 'Place the blocks', algos: [['contiguous', 'CONTIGUOUS'], ['linked', 'LINKED'], ['indexed', 'INDEXED']] },
  { id: 'sync', name: 'SYNCHRONIZATION', blurb: 'Critical sections', algos: [['critical', 'CRITICAL SECTION'], ['peterson', "PETERSON'S"], ['hardware', 'TSL / SWAP'], ['mutex', 'MUTEX'], ['semaphore', 'SEMAPHORES']] },
  { id: 'lockdown', name: 'LOCKDOWN', blurb: 'Drive the locks', algos: [['mutex', 'MUTEX LOCK'], ['binary', 'BINARY SEM'], ['counting', 'COUNTING SEM']] }
];
export const modeById = id => MODES.find(m => m.id === id);
export const modeName = id => (modeById(id) || {}).name || String(id || '').toUpperCase();
export const algoName = (mode, algo) => ((modeById(mode)?.algos.find(a => a[0] === algo)) || [, String(algo || '').toUpperCase()])[1];

export const ROLES = {
  student: { id: 'student', title: 'ARCADE EXPLORERS', short: 'EXPLORER', tag: 'PLAYER 1', accent: '#6E8B6B', blurb: 'Practice any game, or join your mentor’s contest with a code.' },
  mentor: { id: 'mentor', title: 'ARCADE MENTORS', short: 'MENTOR', tag: 'GAME MASTER', accent: '#A67B5B', blurb: 'Start contests, send join codes and review contest scores. Play any game to test it.' },
};
