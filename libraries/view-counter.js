// Runs as soon as this script does, so a visitor who leaves before a heavy
// page finishes loading is still counted.
(() => {

    // Open any page once with ?owner=1 to stop counting your own views on that
    // browser. ?owner=0 turns counting back on.
    let isOwner = false;
    try {
        const owner = new URLSearchParams(window.location.search).get("owner");
        if (owner === "1") localStorage.setItem("rv-owner", "1");
        if (owner === "0") localStorage.removeItem("rv-owner");
        isOwner = localStorage.getItem("rv-owner") === "1";
    } catch (e) { /* storage blocked: count as usual */ }

    if (isOwner) return;

    const parts = window.location.pathname
    .split("/")
    .filter(Boolean);

    const last =
    parts[parts.length - 1] === "index.html"
        ? parts[parts.length - 2]
        : parts[parts.length - 1];

    // The home page has no folder name, so it is sent as "home".
    // The worker counts it for countries only, not as a tool.
    const slug = last || "home";

    // The home page does not load config.js, so keep a fallback address.
    const apiBase =
        (window.Rameshverse && window.Rameshverse.API_BASE) ||
        "https://rameshverse-api.ramesh-rkvfx.workers.dev";

    // Only the page name is sent. "wd=1" marks an automated browser
    // (Selenium, Playwright...) so it is left out of the country totals.
    const flag = navigator.webdriver ? "?wd=1" : "";

    fetch(`${apiBase}/api/view/${slug}${flag}`, { keepalive: true })
        .catch(error =>
            console.error("View counter failed:", error)
        );

})();
