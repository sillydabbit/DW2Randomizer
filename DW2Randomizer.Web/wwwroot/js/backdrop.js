// Keeps the pixel-art backdrop (img/rhone.png, 1920 x 1088) crisp: pixel art only stays sharp at a
// whole number of screen pixels per image pixel, so pick the smallest whole scale that is at least
// 2 page pixels per image pixel and still covers the window.
(function () {
    const W = 1920, H = 1088, ZOOM = 2;
    function fit() {
        const dpr = window.devicePixelRatio || 1;
        const k = Math.max(Math.ceil(ZOOM * dpr), Math.ceil(Math.max(innerWidth * dpr / W, innerHeight * dpr / H)));
        document.documentElement.style.setProperty("--backdrop-size", `${W * k / dpr}px ${H * k / dpr}px`);
    }
    fit();
    window.addEventListener("resize", fit);
})();
