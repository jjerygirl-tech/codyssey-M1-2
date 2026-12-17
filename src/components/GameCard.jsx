import { memo } from 'react';
import { Link } from 'react-router-dom';
import RatingStars from './RatingStars.jsx';
import StatusBadge from './StatusBadge.jsx';
import { categoryLabel } from '../lib/games.js';

function GameCard({ game, compact = false }) {
  return <Link to={`/items/${game.id}`} className={`game-card${compact ? ' game-card-compact' : ''}`}>
    <div className="game-card-head"><h3>{game.title}</h3><StatusBadge status={game.status} /></div>
    <p className="game-card-meta">{categoryLabel(game.category)} · {game.playerCount} · {game.playMinutes}분</p>
    {!compact && <><RatingStars value={game.rating} />{game.memo && <p className="game-card-memo">{game.memo}</p>}</>}
  </Link>;
}
export default memo(GameCard);
