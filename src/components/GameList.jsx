import GameCard from './GameCard.jsx';

export default function GameList({ games, compact = false }) {
  return <ul className={`game-list${compact ? ' game-list-compact' : ''}`}>
    {games.map((game) => <li key={game.id}><GameCard game={game} compact={compact} /></li>)}
  </ul>;
}
