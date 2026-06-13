(function () {
    function onReady(callback) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", callback);
        } else {
            callback();
        }
    }

    function normalize(value) {
        return (value || "").toString().trim().toLowerCase();
    }

    onReady(function () {
        var menuToggle = document.querySelector("[data-menu-toggle]");
        var nav = document.querySelector("[data-site-nav]");

        if (menuToggle && nav) {
            menuToggle.addEventListener("click", function () {
                nav.classList.toggle("is-open");
            });
        }

        document.querySelectorAll("[data-search-form]").forEach(function (form) {
            form.addEventListener("submit", function (event) {
                event.preventDefault();
                var input = form.querySelector("input[name='q']");
                var value = input ? input.value.trim() : "";
                var url = new URL("./search.html", window.location.href);
                if (value) {
                    url.searchParams.set("q", value);
                }
                window.location.href = url.href;
            });
        });

        document.querySelectorAll("[data-hero]").forEach(function (hero) {
            var slides = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-slide]"));
            var dots = Array.prototype.slice.call(hero.querySelectorAll("[data-hero-dot]"));
            var current = 0;
            var timer = null;

            function show(index) {
                if (!slides.length) {
                    return;
                }
                current = (index + slides.length) % slides.length;
                slides.forEach(function (slide, slideIndex) {
                    slide.classList.toggle("is-active", slideIndex === current);
                });
                dots.forEach(function (dot, dotIndex) {
                    dot.classList.toggle("is-active", dotIndex === current);
                });
            }

            function start() {
                if (timer) {
                    window.clearInterval(timer);
                }
                timer = window.setInterval(function () {
                    show(current + 1);
                }, 5200);
            }

            dots.forEach(function (dot) {
                dot.addEventListener("click", function () {
                    show(Number(dot.getAttribute("data-hero-dot") || 0));
                    start();
                });
            });

            show(0);
            start();
        });

        document.querySelectorAll("[data-filter-scope]").forEach(function (scope) {
            var search = scope.querySelector("[data-filter-search]");
            var year = scope.querySelector("[data-filter-year]");
            var type = scope.querySelector("[data-filter-type]");
            var region = scope.querySelector("[data-filter-region]");
            var cards = Array.prototype.slice.call(scope.querySelectorAll(".movie-card"));
            var empty = scope.querySelector("[data-empty-state]");
            var params = new URLSearchParams(window.location.search);
            var q = params.get("q") || "";

            if (search && q) {
                search.value = q;
            }

            function apply() {
                var keyword = normalize(search ? search.value : "");
                var yearValue = normalize(year ? year.value : "");
                var typeValue = normalize(type ? type.value : "");
                var regionValue = normalize(region ? region.value : "");
                var shown = 0;

                cards.forEach(function (card) {
                    var haystack = normalize([
                        card.getAttribute("data-title"),
                        card.getAttribute("data-tags"),
                        card.getAttribute("data-year"),
                        card.getAttribute("data-region"),
                        card.getAttribute("data-type")
                    ].join(" "));
                    var matchKeyword = !keyword || haystack.indexOf(keyword) !== -1;
                    var matchYear = !yearValue || normalize(card.getAttribute("data-year")) === yearValue;
                    var matchType = !typeValue || normalize(card.getAttribute("data-type")) === typeValue;
                    var matchRegion = !regionValue || normalize(card.getAttribute("data-region")) === regionValue;
                    var visible = matchKeyword && matchYear && matchType && matchRegion;

                    card.style.display = visible ? "" : "none";
                    if (visible) {
                        shown += 1;
                    }
                });

                if (empty) {
                    empty.classList.toggle("is-visible", shown === 0);
                }
            }

            [search, year, type, region].forEach(function (control) {
                if (control) {
                    control.addEventListener("input", apply);
                    control.addEventListener("change", apply);
                }
            });

            apply();
        });
    });
})();
