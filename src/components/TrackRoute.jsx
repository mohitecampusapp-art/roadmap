import { getTrack } from '../data/tracks.js';
import TrackView from './TrackView.jsx';

// Poora track data (~850 KB) sirf tab load hota hai jab user koi roadmap kholta hai.
export default function TrackRoute({ id, startJump }) {
  return <TrackView track={getTrack(id)} startJump={startJump} />;
}
