window.addEventListener("load", () => {

    const parts = window.location.pathname
    .split("/")
    .filter(Boolean);

    const slug =
    parts[parts.length - 1] === "index.html"
        ? parts[parts.length - 2]
        : parts[parts.length - 1];

    // The home page has no tool name, so there is nothing to count.
    if (!slug) return;

    // Only the tool name is sent. "wd=1" marks an automated browser
    // (Selenium, Playwright...) so it is left out of the country totals.
    const flag = navigator.webdriver ? "?wd=1" : "";

    fetch(`${window.Rameshverse.API_BASE}/api/view/${slug}${flag}`)
        .catch(error =>
            console.error("View counter failed:", error)
        );

});
