(() => {
	const btn = document.querySelector(".menu-btn"), nav = document.getElementById("nav");
	if (btn && nav) btn.addEventListener("click", () => {
		const open = nav.classList.toggle("open");
		btn.setAttribute("aria-expanded", open);
	});
	document.querySelectorAll(".mail button").forEach(b => b.addEventListener("click", () => {
		const t = b.previousElementSibling;
		navigator.clipboard.writeText(t.textContent).then(() => {
			const da = document.documentElement.lang === "da"; b.textContent = da ? "Kopieret" : "Copied"; setTimeout(() => b.textContent = da ? "Kopiér" : "Copy", 1600);
		}).catch(() => {
			const r = document.createRange(); r.selectNodeContents(t);
			const s = getSelection(); s.removeAllRanges(); s.addRange(r);
		});
	}));

	// picture viewer: gallery links open in a dialog instead of the bare image;
	// arrows / arrow keys / swipe go through all pictures on the page, round and round
	const shots = [...document.querySelectorAll(".gallery a[href]")].filter(a => a.querySelector("img"));
	if (shots.length) {
		const da = document.documentElement.lang === "da";
		const arrow = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
		const sd = document.createElement("dialog");
		sd.className = "shot-dlg";
		sd.setAttribute("aria-label", da ? "Billede" : "Picture");
		sd.innerHTML = `<form method="dialog"><button class="x" type="submit">${da ? "Luk" : "Close"} &times;</button></form>
			<figure><div class="shot-stage"><img alt="">
			<button type="button" class="shot-nav shot-prev" aria-label="${da ? "Forrige billede" : "Previous picture"}">${arrow("M15 5l-7 7 7 7")}</button>
			<button type="button" class="shot-nav shot-next" aria-label="${da ? "Næste billede" : "Next picture"}">${arrow("M9 5l7 7-7 7")}</button>
			</div><figcaption><span class="shot-cap"></span> <span class="shot-n"></span></figcaption></figure>`;
		document.body.append(sd);
		const si = sd.querySelector(".shot-stage img"), sc = sd.querySelector(".shot-cap"), sn = sd.querySelector(".shot-n");
		let cur = 0;
		const show = i => {
			cur = (i + shots.length) % shots.length;
			const a = shots[cur], t = a.querySelector("img").alt;
			si.src = a.href; si.alt = t; sc.textContent = t; sn.textContent = shots.length > 1 ? (cur + 1) + " / " + shots.length : "";
			for (const d of [-1, 1]) new Image().src = shots[(cur + d + shots.length) % shots.length].href;   // (next / previous ready)
			if (!sd.open) sd.showModal();
		};
		shots.forEach((a, i) => a.addEventListener("click", e => {
			if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;   // new tab etc. still works
			e.preventDefault(); show(i);
		}));
		sd.querySelector(".shot-prev").addEventListener("click", () => show(cur - 1));
		sd.querySelector(".shot-next").addEventListener("click", () => show(cur + 1));
		if (shots.length < 2) sd.querySelectorAll(".shot-nav").forEach(b => b.hidden = true);
		sd.addEventListener("keydown", e => {
			if (e.key === "ArrowLeft") { e.preventDefault(); show(cur - 1); }
			else if (e.key === "ArrowRight") { e.preventDefault(); show(cur + 1); }
		});
		let sx = null, sy = 0;
		si.addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, {passive: true});
		si.addEventListener("touchend", e => {
			if (sx === null) return;
			const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
			if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(cur + (dx < 0 ? 1 : -1));
		});
		sd.addEventListener("click", e => { if (e.target === sd) sd.close(); });
	}
})();
