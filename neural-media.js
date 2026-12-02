import { manageFilmPlayback } from './film-playback.js?v=3';

const section = document.getElementById('neural');
if (section) {
  manageFilmPlayback(section, [...section.querySelectorAll('video.neural-video')],
    document.getElementById('neural-hero-film'));
}
