/* Edit PAGES and LINKS here. The nav and footer on every page come from this file. */
const PAGES = [
  { href: "index.html",         label: "home" },
  { href: "news.html",          label: "news" },
  { href: "projects.html",      label: "projects" },
  { href: "events.html",        label: "events" },
  { href: "videos.html",        label: "photos" },
  { href: "photos.html",        label: "photos" },
  { href: "more-projects.html", label: "more on projects" },
];

const LINKS = [
  { href: "https://www.instagram.com/akovtak/", label: "instagram" },
  { href: "https://www.facebook.com/akovtak/",  label: "facebook" },
  { href: "https://soundcloud.com/akovtak",     label: "soundcloud" },
  { href: "https://www.youtube.com/@nirvanished", label: "youtube" },
  { href: "mailto:lksndr.cptn(at)gmail.com", label: "mail" },
];

const stripExt = (s) => s.replace(/\.html$/, "");
const here = stripExt(location.pathname.split("/").pop() || "index");
const pageIndex = PAGES.findIndex((p) => stripExt(p.href) === here);

// every second page (2nd, 4th, 6th …) is inverted; runs before the page paints, so there's no flash
if (pageIndex % 2 === 1) document.documentElement.classList.add("invert");

document.addEventListener("DOMContentLoaded", () => {
  const nav = document.createElement("nav");
  nav.className = "side-nav";
  nav.setAttribute("aria-label", "Pages");
  nav.innerHTML = PAGES.map((p, i) =>
    `<a href="${p.href}"${i === pageIndex ? ' class="active" aria-current="page"' : ""}>${p.label}</a>`
  ).join("");
  document.body.prepend(nav);

  const footer = document.createElement("footer");
  footer.className = "footer";
  footer.innerHTML = `
    <ul class="footer-links">
      ${LINKS.map((l) => `<li><a href="${l.href}" target="_blank" rel="noopener">${l.label}</a></li>`).join("")}
    </ul>
    <p>© ${new Date().getFullYear()} Aleksandra Gudkova</p>`;
  document.body.appendChild(footer);
});
