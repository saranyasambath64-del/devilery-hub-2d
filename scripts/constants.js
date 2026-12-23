export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 600;

export const COLORS = {
  background: '#0b1120',
  road: '#1e293b',
  roadLine: '#475569',
  hubFill: '#0ea5e9',
  hubStroke: '#7dd3fc',
  playerBody: '#f8fafc',
  playerCab: '#38bdf8',
  obstacleFill: '#334155',
  obstacleStroke: '#475569',
  hazardFill: '#f59e0b',
};

export const ZONE_TYPES = [
  { id: 'north', name: 'North', color: '#22c55e', label: 'N' },
  { id: 'east', name: 'East', color: '#f59e0b', label: 'E' },
  { id: 'south', name: 'South', color: '#ec4899', label: 'S' },
  { id: 'west', name: 'West', color: '#a855f7', label: 'W' },
  { id: 'northeast', name: 'Northeast', color: '#06b6d4', label: 'NE' },
  { id: 'southwest', name: 'Southwest', color: '#84cc16', label: 'SW' },
];

export const PLAYER_CONFIG = {
  width: 34,
  height: 22,
  speed: 250,
  maxCargo: 2,
};
