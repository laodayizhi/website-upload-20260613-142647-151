(function () {
    function selectAll(selector, root) {
        return Array.prototype.slice.call((root || document).querySelectorAll(selector));
    }

    function setupMobileMenu() {
        var button = document.querySelector('[data-menu-toggle]');
        var menu = document.querySelector('[data-mobile-menu]');
        if (!button || !menu) {
            return;
        }
        button.addEventListener('click', function () {
            menu.classList.toggle('mobile-menu-open');
            button.textContent = menu.classList.contains('mobile-menu-open') ? '×' : '☰';
        });
    }

    function setupHeroCarousel() {
        var carousel = document.querySelector('[data-hero-carousel]');
        if (!carousel) {
            return;
        }
        var slides = selectAll('[data-hero-slide]', carousel);
        var dots = selectAll('[data-hero-dot]', carousel);
        var current = 0;
        var timer;

        function show(index) {
            current = (index + slides.length) % slides.length;
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle('hero-slide-active', slideIndex === current);
            });
            dots.forEach(function (dot, dotIndex) {
                dot.classList.toggle('hero-dot-active', dotIndex === current);
            });
        }

        function start() {
            stop();
            timer = window.setInterval(function () {
                show(current + 1);
            }, 5200);
        }

        function stop() {
            if (timer) {
                window.clearInterval(timer);
            }
        }

        dots.forEach(function (dot, index) {
            dot.addEventListener('click', function () {
                show(index);
                start();
            });
        });

        carousel.addEventListener('mouseenter', stop);
        carousel.addEventListener('mouseleave', start);
        show(0);
        start();
    }

    function setupFilters() {
        selectAll('[data-filter-input]').forEach(function (input) {
            var scopeSelector = input.getAttribute('data-filter-scope') || 'body';
            var scope = document.querySelector(scopeSelector) || document;
            var cards = selectAll('[data-movie-card]', scope);
            var empty = scope.querySelector('[data-empty-state]');

            function filter() {
                var query = input.value.trim().toLowerCase();
                var visible = 0;
                cards.forEach(function (card) {
                    var text = (card.getAttribute('data-text') || '').toLowerCase();
                    var matched = !query || text.indexOf(query) !== -1;
                    card.style.display = matched ? '' : 'none';
                    if (matched) {
                        visible += 1;
                    }
                });
                if (empty) {
                    empty.classList.toggle('empty-state-visible', visible === 0);
                }
            }

            input.addEventListener('input', filter);
            filter();
        });
    }

    function setupSearchQuery() {
        var input = document.querySelector('[data-query-input]');
        if (!input) {
            return;
        }
        var params = new URLSearchParams(window.location.search);
        var q = params.get('q') || '';
        input.value = q;
        input.dispatchEvent(new Event('input'));
    }

    window.initMoviePlayer = function (playerId, source) {
        var player = document.getElementById(playerId);
        if (!player) {
            return;
        }
        var video = player.querySelector('video');
        var overlay = player.querySelector('[data-play-overlay]');
        var started = false;
        var hlsInstance = null;

        function attachSource() {
            if (started || !video) {
                return;
            }
            started = true;
            if (overlay) {
                overlay.classList.add('player-overlay-hidden');
            }
            if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = source;
                playVideo();
                return;
            }
            if (window.Hls && window.Hls.isSupported()) {
                hlsInstance = new Hls({
                    enableWorker: true,
                    lowLatencyMode: true
                });
                hlsInstance.loadSource(source);
                hlsInstance.attachMedia(video);
                hlsInstance.on(Hls.Events.MANIFEST_PARSED, function () {
                    playVideo();
                });
                window.setTimeout(playVideo, 0);
                return;
            }
            video.src = source;
            playVideo();
        }

        function playVideo() {
            var result = video.play();
            if (result && typeof result.catch === 'function') {
                result.catch(function () {
                    if (overlay) {
                        overlay.classList.remove('player-overlay-hidden');
                    }
                    started = false;
                    if (hlsInstance) {
                        hlsInstance.destroy();
                        hlsInstance = null;
                    }
                });
            }
        }

        if (overlay) {
            overlay.addEventListener('click', function (event) {
                event.preventDefault();
                attachSource();
            });
        }
        video.addEventListener('click', function () {
            if (!started) {
                attachSource();
            }
        });
    };

    document.addEventListener('DOMContentLoaded', function () {
        setupMobileMenu();
        setupHeroCarousel();
        setupFilters();
        setupSearchQuery();
    });
}());
