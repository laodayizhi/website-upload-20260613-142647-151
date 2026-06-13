(function () {
    function attachSource(video, source) {
        if (video.getAttribute("data-ready") === "1") {
            return;
        }

        if (video.canPlayType("application/vnd.apple.mpegurl")) {
            video.src = source;
        } else if (window.Hls && window.Hls.isSupported()) {
            var hls = new window.Hls({
                enableWorker: true,
                lowLatencyMode: false
            });
            hls.loadSource(source);
            hls.attachMedia(video);
            video.hlsController = hls;
        } else {
            video.src = source;
        }

        video.setAttribute("data-ready", "1");
    }

    window.initMoviePlayer = function (videoId, source) {
        var video = document.getElementById(videoId);
        if (!video || !source) {
            return;
        }

        var shell = video.closest("[data-player-shell]");
        var trigger = shell ? shell.querySelector("[data-play-trigger]") : null;

        function start(event) {
            if (event) {
                event.preventDefault();
            }
            attachSource(video, source);
            if (trigger) {
                trigger.classList.add("is-hidden");
            }
            var playPromise = video.play();
            if (playPromise && typeof playPromise.catch === "function") {
                playPromise.catch(function () {});
            }
        }

        if (trigger) {
            trigger.addEventListener("click", start);
        }

        video.addEventListener("click", function () {
            if (video.paused) {
                start();
            }
        });
    };
})();
