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
    // Two animation frames let the browser paint the "Generating..." state before the work starts.
    paint: () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
};
