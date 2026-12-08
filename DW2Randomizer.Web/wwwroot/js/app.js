// Small browser helpers called from Blazor.
window.dw2r = {
    download: function (fileName, bytes) {
        const blob = new Blob([bytes], { type: "application/octet-stream" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
    load: key => localStorage.getItem(key),
    save: (key, value) => localStorage.setItem(key, value),
    remove: key => localStorage.removeItem(key),
    copy: text => navigator.clipboard.writeText(text),
    setUrl: url => { if (url !== location.href) history.replaceState(history.state, "", url); },
    // Tell the page when the hash changes (a #flags=...&seed=... link pasted into an open tab).
    // replaceState in setUrl never fires this, so the page's own updates don't echo back.
    onHashChange: ref => window.addEventListener("hashchange", () => ref.invokeMethodAsync("HashChanged", location.hash)),
    // Scroll an element into view (the seed summary after generating).
    reveal: id => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "end" }),
    // Let the browser paint the "working" state before the (blocking) generation starts.
    // Animation frames never fire in a background tab, so a timeout backs them up.
    paint: () => new Promise(r => {
        requestAnimationFrame(() => requestAnimationFrame(r));
        setTimeout(r, 100);
    })
};
