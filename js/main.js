// Mobile menu, smooth scrolling and the motion layer. No dependencies.
// Motion is skipped entirely when the visitor prefers reduced motion.
document.addEventListener('DOMContentLoaded', function () {
    var btn = document.querySelector('.menu-btn');
    var nav = document.getElementById('site-nav');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function setMenu(open) {
        nav.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', String(open));
        btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    if (btn && nav) {
        btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); btn.focus(); }
        });
    }

    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
        a.addEventListener('click', function (e) {
            var id = a.getAttribute('href');
            var target = id.length > 1 ? document.querySelector(id) : null;
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
            if (history.replaceState) history.replaceState(null, '', id);
            if (nav) setMenu(false);
        });
    });

    if (!reduce && 'IntersectionObserver' in window) initMotion();
});

function initMotion() {
    var root = document.documentElement;
    var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    root.classList.add('anim');

    function el(tag, cls) { var n = document.createElement(tag); if (cls) n.className = cls; n.setAttribute('aria-hidden', 'true'); return n; }

    /* Scroll progress bar + nav shadow */
    var bar = el('div', 'scroll-progress');
    document.body.appendChild(bar);
    var nav = document.querySelector('.nav');
    var ticking = false;
    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
            var h = root.scrollHeight - window.innerHeight;
            bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, window.scrollY / h) : 0) + ')';
            if (nav) nav.classList.toggle('scrolled', window.scrollY > 8);
            ticking = false;
        });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    /* Hero name: words slide up from a mask */
    var name = document.querySelector('.hero-name');
    if (name) {
        var words = name.textContent.trim().split(/\s+/);
        name.setAttribute('aria-label', words.join(' '));
        name.textContent = '';
        words.forEach(function (w, i) {
            var mask = el('span', 'w');
            var inner = document.createElement('span');
            inner.textContent = w;
            inner.style.setProperty('--i', i);
            mask.appendChild(inner);
            name.appendChild(mask);
            if (i < words.length - 1) name.appendChild(document.createTextNode(' '));
        });
    }

    /* Ambient glows; cursor spotlight on fine pointers */
    var hero = document.querySelector('.hero');
    var contact = document.querySelector('.contact');
    [hero, contact].forEach(function (host) {
        if (!host) return;
        var orbs = el('div', 'orbs');
        ['o1', 'o2', 'o3'].forEach(function (c) { orbs.appendChild(el('span', 'orb ' + c)); });
        host.insertBefore(orbs, host.firstChild);
        if (fine) {
            var spot = el('div', 'spot');
            host.insertBefore(spot, host.firstChild);
            var raf = 0;
            host.addEventListener('pointermove', function (e) {
                if (raf) return;
                raf = requestAnimationFrame(function () {
                    var r = host.getBoundingClientRect();
                    spot.style.setProperty('--mx', (e.clientX - r.left) + 'px');
                    spot.style.setProperty('--my', (e.clientY - r.top) + 'px');
                    if (host === hero) {
                        var photo = host.querySelector('.hero-photo');
                        if (photo) {
                            photo.style.setProperty('--px', (((e.clientX - r.left) / r.width - 0.5) * -18).toFixed(1) + 'px');
                            photo.style.setProperty('--py', (((e.clientY - r.top) / r.height - 0.5) * -14).toFixed(1) + 'px');
                        }
                    }
                    raf = 0;
                });
            });
        }
    });

    /* Count-up numbers */
    function fmt(v, d) {
        var t = v.toFixed(d.dec);
        if (d.comma) t = t.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return t + d.suf;
    }
    function prep(node) {
        var m = /^(\d[\d,]*(?:\.\d+)?)(.*)$/.exec(node.textContent.trim());
        if (!m) return;
        node._cu = { to: parseFloat(m[1].replace(/,/g, '')), dec: (m[1].split('.')[1] || '').length, comma: m[1].indexOf(',') > -1, suf: m[2] };
        node.textContent = fmt(0, node._cu);
    }
    function run(node, delay) {
        var d = node._cu;
        if (!d || node._ran) return;
        node._ran = true;
        var dur = 1500, t0 = null;
        function step(ts) {
            if (t0 === null) t0 = ts + (delay || 0);
            var p = Math.max(0, Math.min(1, (ts - t0) / dur));
            var eased = 1 - Math.pow(1 - p, 3);
            node.textContent = fmt(d.to * eased, d);
            if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
        /* Fallback: if frames are throttled (background tab, print, preview), still land on the real value. */
        setTimeout(function () { node.textContent = fmt(d.to, d); }, (delay || 0) + dur + 250);
    }
    document.querySelectorAll('.proof-num, .case-metric').forEach(prep);
    document.querySelectorAll('.proof-num').forEach(function (n, i) { run(n, 450 + i * 90); });

    /* Scroll reveal with per-group stagger */
    var sel = ['.section-head', '.job-head', '.job-about', '.case', '.proj', '.skill', '.cert', '.article-card', '.edu', '.langs', '.contact-inner > *'].join(',');
    var targets = document.querySelectorAll(sel);
    Array.prototype.forEach.call(targets, function (t) {
        var sibs = Array.prototype.filter.call(t.parentNode.children, function (c) { return c.matches(sel); });
        t.style.setProperty('--d', Math.min(sibs.indexOf(t), 5) * 80 + 'ms');
        t.classList.add('reveal');
    });
    function settle(t) {
        function done() { t.classList.remove('reveal', 'in'); t.style.removeProperty('--d'); }
        t.addEventListener('transitionend', function f(e) { if (e.propertyName === 'translate') { t.removeEventListener('transitionend', f); done(); } });
        setTimeout(done, 2600);
    }
    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
            if (!e.isIntersecting) return;
            var t = e.target;
            io.unobserve(t);
            t.classList.add('in');
            if (t.classList.contains('section-head')) t.classList.add('drawn');
            Array.prototype.forEach.call(t.querySelectorAll('.case-metric'), function (n) { run(n, 250); });
            settle(t);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    Array.prototype.forEach.call(targets, function (t) { io.observe(t); });

    /* Nav: highlight the section in view */
    var links = {};
    document.querySelectorAll('.nav-links a[href^="#"]').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
            if (!links[e.target.id]) return;
            if (e.isIntersecting) {
                Object.keys(links).forEach(function (k) { links[k].removeAttribute('aria-current'); });
                links[e.target.id].setAttribute('aria-current', 'true');
            }
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) spy.observe(s); });

    if (!fine) return;

    /* Magnetic buttons */
    document.querySelectorAll('.btn').forEach(function (b) {
        b.addEventListener('pointermove', function (e) {
            var r = b.getBoundingClientRect();
            b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + 'px ' + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + 'px';
        });
        b.addEventListener('pointerleave', function () { b.style.translate = ''; });
    });

    /* Card tilt */
    document.querySelectorAll('.proj, .article-card, .cert').forEach(function (c) {
        c.addEventListener('pointermove', function (e) {
            var r = c.getBoundingClientRect();
            var amp = r.width > 600 ? 2 : 5;
            var nx = (e.clientX - r.left) / r.width - 0.5;
            var ny = (e.clientY - r.top) / r.height - 0.5;
            c.style.transform = 'perspective(900px) rotateX(' + (-ny * amp).toFixed(2) + 'deg) rotateY(' + (nx * amp).toFixed(2) + 'deg) translateY(-3px)';
        });
        c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });
}
