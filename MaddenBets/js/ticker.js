// ticker.js - The Scrolling News Bar
document.addEventListener("DOMContentLoaded", function() {
    
    // 1. Create Ticker Elements
    const tickerWrap = document.createElement("div");
    
    // Style: Dark bar at the top of the screen
    tickerWrap.style.cssText = `
        width: 100%;
        background: #000;
        color: #0f0; /* Hacker Green */
        font-family: 'Courier New', monospace;
        font-size: 12px;
        padding: 5px 0;
        border-bottom: 2px solid #0055aa;
        overflow: hidden;
        white-space: nowrap;
        position: relative;
        z-index: 999;
    `;

    // 2. The Content
    const newsItems = [
        "LIVE: RAMS 24 - PATRIOTS 17 (4th QTR)",
        "BREAKING: John Madden to appear on cover of Madden 2003?",
        "SCORE UPDATE: E. Smith rushes for 120 yds vs Giants",
        "INJURY REPORT: M. Faulk (Probable - Knee)",
        "MARKET ALERT: 'Patriots +14' is seeing heavy action...",
        "WEATHER: Snow expected in Foxboro this weekend",
        "TECH: Xbox sales surpass 1 million units",
        "RUMOR: Brett Favre considering retirement? (False)"
    ];

    // Join with spacing
    const tickerText = newsItems.join("  +++  ") + "  +++  " + newsItems.join("  +++  ");

    // 3. The Scrolling Container
    tickerWrap.innerHTML = `
        <div id="scroll-text" style="display: inline-block; padding-left: 100%;">
            ${tickerText}
        </div>
    `;

    // 4. Inject into Body (Before everything else)
    document.body.prepend(tickerWrap);

    // 5. Animate
    let pos = window.innerWidth;
    const element = document.getElementById("scroll-text");
    
    function scroll() {
        pos -= 2; // Speed
        if (pos < -element.offsetWidth / 2) {
            pos = 0; // Loop
        }
        element.style.transform = `translateX(${pos}px)`;
        requestAnimationFrame(scroll);
    }
    scroll();
});
