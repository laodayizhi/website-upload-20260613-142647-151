document.addEventListener("DOMContentLoaded", function () {
  setupMobileNav();
  setupHeroSlider();
  setupFilters();
  setupPlayers();
});

function setupMobileNav() {
  var toggle = document.querySelector(".mobile-toggle");
  var menu = document.querySelector(".mobile-nav");

  if (!toggle || !menu) {
    return;
  }

  toggle.addEventListener("click", function () {
    var isOpen = menu.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });
}

function setupHeroSlider() {
  var slides = Array.prototype.slice.call(document.querySelectorAll(".hero-slide"));
  var dots = Array.prototype.slice.call(document.querySelectorAll(".hero-dot"));

  if (slides.length === 0) {
    return;
  }

  var index = 0;
  var timer = null;

  function show(nextIndex) {
    index = nextIndex;
    slides.forEach(function (slide, slideIndex) {
      slide.classList.toggle("is-active", slideIndex === index);
    });
    dots.forEach(function (dot, dotIndex) {
      dot.classList.toggle("is-active", dotIndex === index);
    });
  }

  function start() {
    if (timer) {
      window.clearInterval(timer);
    }
    timer = window.setInterval(function () {
      show((index + 1) % slides.length);
    }, 5200);
  }

  dots.forEach(function (dot, dotIndex) {
    dot.addEventListener("click", function () {
      show(dotIndex);
      start();
    });
  });

  start();
}

function setupFilters() {
  var scopes = Array.prototype.slice.call(document.querySelectorAll(".filter-scope"));

  scopes.forEach(function (scope) {
    var input = scope.querySelector(".filter-input");
    var typeSelect = scope.querySelector(".filter-type");
    var yearSelect = scope.querySelector(".filter-year");
    var cards = Array.prototype.slice.call(scope.querySelectorAll(".movie-card"));
    var empty = scope.querySelector(".no-result");

    function normalize(value) {
      return String(value || "").toLowerCase().trim();
    }

    function apply() {
      var keyword = normalize(input ? input.value : "");
      var typeValue = typeSelect ? typeSelect.value : "";
      var yearValue = yearSelect ? yearSelect.value : "";
      var visible = 0;

      cards.forEach(function (card) {
        var text = normalize(card.getAttribute("data-search"));
        var typeMatch = !typeValue || card.getAttribute("data-type") === typeValue;
        var yearMatch = !yearValue || card.getAttribute("data-year") === yearValue;
        var keywordMatch = !keyword || text.indexOf(keyword) !== -1;
        var shouldShow = typeMatch && yearMatch && keywordMatch;

        card.hidden = !shouldShow;
        if (shouldShow) {
          visible += 1;
        }
      });

      if (empty) {
        empty.hidden = visible !== 0;
      }
    }

    if (input) {
      input.addEventListener("input", apply);
    }
    if (typeSelect) {
      typeSelect.addEventListener("change", apply);
    }
    if (yearSelect) {
      yearSelect.addEventListener("change", apply);
    }
  });
}

function setupPlayers() {
  var players = Array.prototype.slice.call(document.querySelectorAll(".movie-player"));

  players.forEach(function (player) {
    var video = player.querySelector("video");
    var button = player.querySelector(".play-overlay");
    var videoUrl = player.getAttribute("data-video");
    var ready = false;
    var hlsInstance = null;

    if (!video || !button || !videoUrl) {
      return;
    }

    function attach() {
      if (ready) {
        return;
      }

      ready = true;

      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = videoUrl;
        return;
      }

      if (window.Hls && window.Hls.isSupported()) {
        hlsInstance = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true
        });
        hlsInstance.loadSource(videoUrl);
        hlsInstance.attachMedia(video);
        return;
      }

      video.src = videoUrl;
    }

    function begin() {
      attach();
      video.controls = true;
      player.classList.add("is-playing");

      var result = video.play();
      if (result && typeof result.catch === "function") {
        result.catch(function () {
          player.classList.remove("is-playing");
        });
      }
    }

    button.addEventListener("click", begin);

    video.addEventListener("click", function () {
      if (!ready || video.paused) {
        begin();
      }
    });

    window.addEventListener("pagehide", function () {
      if (hlsInstance) {
        hlsInstance.destroy();
        hlsInstance = null;
      }
    });
  });
}
