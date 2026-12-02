import { manageFilmPlayback } from './film-playback.js?v=2';

const section = document.getElementById('neural');
if (section) {
  manageFilmPlayback(section, [...section.querySelectorAll('video.neural-video')],
    document.getElementById('neural-hero-film'));
}
