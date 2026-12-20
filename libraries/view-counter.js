window.addEventListener("load", () => {

    const parts = window.location.pathname
    .split("/")
    .filter(Boolean);

    const slug =
    parts[parts.length - 1] === "index.html"
        ? parts[parts.length - 2]
        : parts[parts.length - 1];

    // Small, anonymous hints that help tell real visitors from automated browsers.
    // The worker can ignore them; nothing breaks if it does.
    let tz = "";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}

    const hints = new URLSearchParams({
        wd: navigator.webdriver ? 1 : 0,                // 1 = automated browser (Selenium, Playwright...)
        sw: screen.width,                               // screen size
        sh: screen.height,
        vw: window.innerWidth,                          // browser window size
        vh: window.innerHeight,
        dpr: window.devicePixelRatio || 1,              // pixel ratio
        lang: navigator.language || "",                 // e.g. ja-JP, en-US
        tz: tz,                                         // e.g. Asia/Tokyo, UTC
        touch: navigator.maxTouchPoints || 0            // touch points (phones/tablets)
    });

    fetch(`${window.Rameshverse.API_BASE}/api/view/${slug}?${hints}`)
        .catch(error =>
            console.error("View counter failed:", error)
        );

});
