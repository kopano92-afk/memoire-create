// nfc-video-player.js
// Served as a static, same-origin file so it satisfies CSP script-src 'self'.
// Do NOT inline this into the HTML response — inline <script> blocks are
// blocked by the site's Content-Security-Policy.

(function () {
  function init() {
    var landing = document.getElementById('videoLanding');
    var player = document.getElementById('videoPlayer');
    var video = document.getElementById('memVideo');

    // Bail quietly if this isn't a video page (e.g. image memory)
    if (!video || !player || !landing) return;

    var playBtn = document.getElementById('playBtn');
    var playPauseBtn = document.getElementById('playPauseBtn');
    var playIcon = document.getElementById('playIcon');
    var pauseIcon = document.getElementById('pauseIcon');
    var scrubber = document.getElementById('scrubber');
    var scrubberFill = document.getElementById('scrubberFill');
    var timeCurrent = document.getElementById('timeCurrent');
    var timeDuration = document.getElementById('timeDuration');
    var fullscreenBtn = document.getElementById('fullscreenBtn');

    function fmt(sec) {
      if (!isFinite(sec)) return '0:00';
      var m = Math.floor(sec / 60);
      var s = Math.floor(sec % 60);
      return m + ':' + (s < 10 ? '0' : '') + s;
    }

    playBtn.addEventListener('click', function () {
      landing.hidden = true;
      player.hidden = false;
      video.play().catch(function () {});
    });

    function togglePlay() {
      if (video.paused) { video.play(); } else { video.pause(); }
    }
    playPauseBtn.addEventListener('click', togglePlay);
    video.addEventListener('click', togglePlay);

    video.addEventListener('play', function () {
      playIcon.style.display = 'none';
      pauseIcon.style.display = '';
    });
    video.addEventListener('pause', function () {
      playIcon.style.display = '';
      pauseIcon.style.display = 'none';
    });

    video.addEventListener('loadedmetadata', function () {
      timeDuration.textContent = fmt(video.duration);
    });

    video.addEventListener('timeupdate', function () {
      timeCurrent.textContent = fmt(video.currentTime);
      var pct = video.duration ? (video.currentTime / video.duration) * 100 : 0;
      scrubberFill.style.width = pct + '%';
    });

    function seek(clientX) {
      var rect = scrubber.getBoundingClientRect();
      var pct = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
      if (video.duration) video.currentTime = pct * video.duration;
    }
    scrubber.addEventListener('click', function (e) { seek(e.clientX); });
    scrubber.addEventListener('touchstart', function (e) {
      seek(e.touches[0].clientX);
    }, { passive: true });

    fullscreenBtn.addEventListener('click', function () {
      if (video.requestFullscreen) {
        video.requestFullscreen();
      } else if (video.webkitEnterFullscreen) {
        // iOS Safari fallback - native fullscreen for <video>
        video.webkitEnterFullscreen();
      } else if (video.webkitRequestFullscreen) {
        video.webkitRequestFullscreen();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();