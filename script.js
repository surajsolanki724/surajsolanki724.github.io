(() => {
    "use strict";
    const $ = (s, c = document) => c.querySelector(s);
    const $$ = (s, c = document) => [...c.querySelectorAll(s)];
    const root = document.documentElement;

    /* ---------- Theme ---------- */
    const saved = localStorage.getItem("theme");
    const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
    root.dataset.theme = saved || (prefersLight ? "light" : "dark");
    $$(".theme-btn").forEach((b) =>
        b.addEventListener("click", () => {
            const next = root.dataset.theme === "dark" ? "light" : "dark";
            root.dataset.theme = next;
            localStorage.setItem("theme", next);
        })
    );

    /* ---------- Mobile menu ---------- */
    const links = $(".nav-links");
    const menuBtn = $(".menu-btn");
    if (menuBtn && links) {
        menuBtn.addEventListener("click", () => {
            const open = links.classList.toggle("open");
            menuBtn.setAttribute("aria-expanded", open);
        });
        $$("a", links).forEach((a) => a.addEventListener("click", () => links.classList.remove("open")));
    }

    /* ---------- Scroll effects ---------- */
    const nav = $(".nav");
    const bar = $(".progress");
    const top = $(".to-top");
    const onScroll = () => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        nav && nav.classList.toggle("scrolled", y > 20);
        bar && (bar.style.width = (max > 0 ? (y / max) * 100 : 0) + "%");
        top && top.classList.toggle("show", y > 600);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    top && top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

    /* ---------- Active nav link on scroll (home page) ---------- */
    const sections = $$("section[id]");
    const anchorLinks = $$('.nav-links a[href^="#"], .nav-links a[href^="index.html#"]');
    if (sections.length && anchorLinks.length) {
        const spy = new IntersectionObserver(
            (entries) =>
                entries.forEach((e) => {
                    if (!e.isIntersecting) return;
                    anchorLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href").endsWith("#" + e.target.id)));
                }),
            { rootMargin: "-45% 0px -50% 0px" }
        );
        sections.forEach((s) => spy.observe(s));
    }

    /* ---------- Reveal on scroll ---------- */
    const io = new IntersectionObserver(
        (entries) =>
            entries.forEach((e) => {
                if (e.isIntersecting) {
                    e.target.classList.add("in");
                    io.unobserve(e.target);
                }
            }),
        { threshold: 0.12 }
    );
    $$(".reveal").forEach((el) => io.observe(el));

    /* ---------- Typing effect ---------- */
    const typed = $(".typed");
    if (typed) {
        const words = JSON.parse(typed.dataset.words);
        let w = 0, c = 0, del = false;
        const tick = () => {
            const word = words[w];
            typed.textContent = word.slice(0, c);
            if (!del && c === word.length) { del = true; return setTimeout(tick, 1600); }
            if (del && c === 0) { del = false; w = (w + 1) % words.length; }
            c += del ? -1 : 1;
            setTimeout(tick, del ? 38 : 80);
        };
        tick();
    }

    /* ---------- Count-up stats ---------- */
    const counters = $$("[data-count]");
    if (counters.length) {
        const co = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                if (!e.isIntersecting) return;
                const el = e.target;
                const end = +el.dataset.count;
                const suffix = el.dataset.suffix || "";
                const start = performance.now();
                const run = (t) => {
                    const p = Math.min((t - start) / 1400, 1);
                    el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + suffix;
                    if (p < 1) requestAnimationFrame(run);
                };
                requestAnimationFrame(run);
                co.unobserve(el);
            });
        }, { threshold: 0.6 });
        counters.forEach((el) => co.observe(el));
    }

    /* ---------- Cursor glow ---------- */
    const glow = $(".cursor-glow");
    if (glow && window.matchMedia("(pointer: fine)").matches) {
        window.addEventListener("pointermove", (e) => {
            glow.style.left = e.clientX + "px";
            glow.style.top = e.clientY + "px";
        }, { passive: true });
    }

    /* ---------- Contact form -> mailto ---------- */
    const form = $("#contact-form");
    if (form) {
        form.addEventListener("submit", (e) => {
            e.preventDefault();
            const d = new FormData(form);
            const subject = encodeURIComponent(d.get("subject") || "Hello from your portfolio");
            const body = encodeURIComponent(`${d.get("message")}\n\n— ${d.get("name")} (${d.get("email")})`);
            window.location.href = `mailto:${form.dataset.to}?subject=${subject}&body=${body}`;
        });
    }

    const yr = $("#year");
    if (yr) yr.textContent = new Date().getFullYear();
})();
