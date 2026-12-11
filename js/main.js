/* =========================================================
   OUAGA GYM — SCRIPT GLOBAL (toutes les pages)
   ========================================================= */

/* ---------------------------------------------------------
   TES INFOS — à remplacer par les vraies plus tard
   --------------------------------------------------------- */
const WHATSAPP = "22660237604"; // numéro WhatsApp : indicatif + numéro, sans + ni espaces

const SALLE = {
  nom: "Ouaga Gym",
  adresse: "Ouaga 2000, Ouagadougou",
  horaires: "Lun – Sam : 5h – 22h<br>Dimanche : 7h – 13h",
  telephone: "+226 60 23 76 04",
  lat: 12.311546245787227,
  lng: -1.4997495994271892,
  adressePrecise: true, // la position est réelle : zoom précis + bouton Itinéraire
};

/* ---------------------------------------------------------
   1. Liens WhatsApp (tous les éléments avec data-whatsapp)
   --------------------------------------------------------- */
const waLink = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;

document.querySelectorAll("[data-whatsapp]").forEach((a) => {
  a.href = waLink(a.dataset.whatsapp);
  a.target = "_blank";
  a.rel = "noopener";
});

/* ---------------------------------------------------------
   2. Boutons : texte qui « roule » au survol
   --------------------------------------------------------- */
document.querySelectorAll(".btn").forEach((btn) => {
  const t = btn.textContent.trim();
  btn.innerHTML = `<span class="btn__roll"><span>${t}</span><span>${t}</span></span>`;
});

/* ---------------------------------------------------------
   3. Header : fond noir au scroll + se cache en descendant
   --------------------------------------------------------- */
const header = document.getElementById("header");
let lastY = 0;

const onScroll = () => {
  const y = window.scrollY;
  header.classList.toggle("is-scrolled", y > 40);
  const goingDown = y > lastY && y > 300;
  header.classList.toggle("is-hidden", goingDown && !document.body.classList.contains("menu-open"));
  lastY = y;
};
window.addEventListener("scroll", onScroll);
onScroll();

/* ---------------------------------------------------------
   4. Menu mobile
   --------------------------------------------------------- */
const burger = document.getElementById("burger");
if (burger) {
  burger.addEventListener("click", () => document.body.classList.toggle("menu-open"));
  document.querySelectorAll(".menu-mobile a").forEach((a) =>
    a.addEventListener("click", () => document.body.classList.remove("menu-open"))
  );
}

/* ---------------------------------------------------------
   5. Lien du menu de la page actuelle souligné
   --------------------------------------------------------- */
const currentPage = location.pathname.split("/").pop() || "index.html";
document.querySelectorAll(".nav a").forEach((a) => {
  if (a.getAttribute("href") === currentPage) a.classList.add("is-current");
});

/* ---------------------------------------------------------
   6. Année automatique dans le footer
   --------------------------------------------------------- */
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ---------------------------------------------------------
   7. Infos de la salle (adresse, horaires, téléphone, itinéraire)
   --------------------------------------------------------- */
const fill = (id, html) => {
  const el = document.getElementById(id);
  if (el) el.innerHTML = html;
};
fill("adresse", SALLE.adresse);
fill("horaires", SALLE.horaires);
fill("telephone", `<a href="tel:${SALLE.telephone.replace(/\s/g, "")}">${SALLE.telephone}</a>`);

const itin = document.getElementById("itineraire");
if (itin) {
  if (SALLE.adressePrecise) {
    itin.href = `https://www.google.com/maps/dir/?api=1&destination=${SALLE.lat},${SALLE.lng}`;
  } else {
    itin.style.display = "none"; // pas d'itinéraire tant que l'adresse n'est pas connue
  }
}

/* ---------------------------------------------------------
   8. Carte (Leaflet, style sombre) — zoom « vol » vers la salle
   --------------------------------------------------------- */
const mapEl = document.getElementById("map");

if (mapEl && window.L) {
  const map = L.map("map", { scrollWheelZoom: false, zoomControl: false })
    .setView([SALLE.lat, SALLE.lng], 12);

  L.control.zoom({ position: "bottomright" }).addTo(map);

  L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
    attribution: "&copy; OpenStreetMap &copy; CARTO",
    maxZoom: 19,
  }).addTo(map);

  const icon = L.divIcon({
    className: "",
    html: '<span class="marker"></span>',
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });

  const marker = L.marker([SALLE.lat, SALLE.lng], { icon })
    .addTo(map)
    .bindPopup(`<div class="popup"><h4>${SALLE.nom}</h4><p>${SALLE.adresse}</p></div>`, {
      closeButton: false,
      offset: [0, -8],
    });

  // Quand la carte arrive à l'écran : vol fluide vers la salle
  let flown = false;
  new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && !flown) {
        flown = true;
        map.invalidateSize();
        map.flyTo([SALLE.lat, SALLE.lng], SALLE.adressePrecise ? 16 : 13, { duration: 2 });
        setTimeout(() => marker.openPopup(), 2100);
      }
    },
    { threshold: 0.4 }
  ).observe(mapEl);
}

/* ---------------------------------------------------------
   9. Carrousel des cours : flèches + glisser à la souris
   --------------------------------------------------------- */
const carousel = document.getElementById("carousel");

if (carousel) {
  const step = () => carousel.querySelector(".class-card").offsetWidth + 16;
  const next = document.getElementById("next");
  const prev = document.getElementById("prev");
  if (next) next.onclick = () => carousel.scrollBy({ left: step(), behavior: "smooth" });
  if (prev) prev.onclick = () => carousel.scrollBy({ left: -step(), behavior: "smooth" });

  let down = false, startX = 0, startScroll = 0, moved = false;

  carousel.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return; // sur mobile, le doigt suffit
    down = true;
    moved = false;
    startX = e.clientX;
    startScroll = carousel.scrollLeft;
  });
  window.addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 5) {
      moved = true;
      carousel.classList.add("is-dragging");
    }
    carousel.scrollLeft = startScroll - dx;
  });
  window.addEventListener("pointerup", () => {
    down = false;
    carousel.classList.remove("is-dragging");
  });
  // Empêche d'ouvrir un lien quand on vient de glisser
  carousel.addEventListener("click", (e) => { if (moved) e.preventDefault(); }, true);
  carousel.addEventListener("dragstart", (e) => e.preventDefault());
}

/* ---------------------------------------------------------
   10. Planning des cours : onglets des jours (page cours)
   --------------------------------------------------------- */
const tabs = document.querySelectorAll(".tab[data-day]");

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const day = tab.dataset.day;
    tabs.forEach((t) => t.classList.toggle("is-active", t === tab));
    document.querySelectorAll(".schedule__day").forEach((d) =>
      d.classList.toggle("is-active", d.dataset.day === day)
    );
  });
});

/* ---------------------------------------------------------
   11. Formulaire de contact → envoi sur WhatsApp (page contact)
   --------------------------------------------------------- */
const form = document.getElementById("contact-form");

if (form) {
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = new FormData(form);
    const msg =
      `Bonjour Ouaga Gym,\n\n` +
      `Nom : ${d.get("nom")}\n` +
      `Téléphone : ${d.get("telephone")}\n` +
      `Objet : ${d.get("objet")}\n\n` +
      `${d.get("message")}`;
    window.open(waLink(msg), "_blank");
    form.reset();
  });
}

/* ---------------------------------------------------------
   12. Animations GSAP (au chargement et au scroll)
   --------------------------------------------------------- */
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const exists = (sel) => document.querySelector(sel);

  // Entrée du hero (accueil et pages intérieures)
  if (exists(".hero__content, .page-hero__content")) {
    gsap.from(".hero__content > *, .page-hero__content > *", {
      y: 60, opacity: 0, duration: 1.2, stagger: 0.12, ease: "power3.out", delay: 0.2,
    });
  }

  // Le fond du hero glisse doucement au scroll
  document.querySelectorAll(".hero, .page-hero").forEach((h) => {
    const media = h.querySelector(".hero__media, .page-hero__media");
    if (!media) return;
    gsap.to(media, {
      yPercent: 20, ease: "none",
      scrollTrigger: { trigger: h, start: "top top", end: "bottom top", scrub: true },
    });
  });

  // Titres qui montent ligne par ligne
  document.querySelectorAll(".split-lines").forEach((t) => {
    gsap.from(t.querySelectorAll(".line > span"), {
      yPercent: 110, duration: 1.2, stagger: 0.1, ease: "power4.out",
      scrollTrigger: { trigger: t, start: "top 85%" },
    });
  });

  // Blocs qui apparaissent en montant
  gsap.utils.toArray("[data-reveal]").forEach((el) => {
    gsap.from(el, {
      y: 50, opacity: 0, duration: 1.1, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%" },
    });
  });

  // Images dévoilées de bas en haut + léger zoom arrière
  gsap.utils.toArray(".reveal-img").forEach((box) => {
    const img = box.querySelector("img");
    const tl = gsap.timeline({ scrollTrigger: { trigger: box, start: "top 85%" } });
    tl.fromTo(box,
      { clipPath: "inset(100% 0 0 0)" },
      { clipPath: "inset(0% 0 0 0)", duration: 1.4, ease: "expo.inOut" }
    );
    if (img) tl.from(img, { scale: 1.3, duration: 1.6, ease: "expo.out" }, "<0.2");
  });

  // Petite image en parallaxe
  gsap.utils.toArray(".parallax").forEach((el) => {
    gsap.to(el, {
      yPercent: -25, ease: "none",
      scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
    });
  });

  // Cartes du carrousel qui arrivent en cascade
  if (exists(".carousel")) {
    gsap.from(".carousel .class-card", {
      x: 80, opacity: 0, duration: 1, stagger: 0.08, ease: "power3.out",
      scrollTrigger: { trigger: ".carousel", start: "top 85%" },
    });
  }

  // Recalcule les positions une fois les images chargées
  window.addEventListener("load", () => ScrollTrigger.refresh());
}