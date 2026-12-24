// Light by default, like the rest of Eva. Dark is a choice in Reading comfort.
// Runs before the page draws, so a saved dark mode or text size never flashes.
(() => { try { const c = document.documentElement.classList, t = localStorage.getItem('eva-theme'), s = localStorage.getItem('eva-size'); if (t === 'dark') c.add('dark'); if (s) c.add('size-' + s); } catch {} })();
// evahealth.com.au can't send the header that stops other sites framing these pages, so they stay blank in a frame.
if (self !== top) document.documentElement.hidden = true;
