const stickyClasses = ["fixed", "h-14"];
const unstickyClasses = ["absolute", "h-20"];
const stickyClassesContainer = [
	"border-neutral-300/50",
	"bg-white/80",
	"dark:border-neutral-600/40",
	"dark:bg-neutral-900/60",
	"backdrop-blur-2xl",
];
const unstickyClassesContainer = ["border-transparent"];

function evaluateHeaderPosition() {
	const headerElement = document.getElementById("header");
	const headerContainer = headerElement?.firstElementChild;
	const menu = document.getElementById("menu");
	if (!headerElement || !headerContainer) return;

	if (window.scrollY > 16) {
		headerContainer.classList.add(...stickyClassesContainer);
		headerContainer.classList.remove(...unstickyClassesContainer);
		headerElement.classList.add(...stickyClasses);
		headerElement.classList.remove(...unstickyClasses);
		menu?.classList.add("top-[56px]");
		menu?.classList.remove("top-[75px]");
	} else {
		headerContainer.classList.remove(...stickyClassesContainer);
		headerContainer.classList.add(...unstickyClassesContainer);
		headerElement.classList.add(...unstickyClasses);
		headerElement.classList.remove(...stickyClasses);
		menu?.classList.remove("top-[56px]");
		menu?.classList.add("top-[75px]");
	}
}

// The toggle shows what clicking it does (a moon in light mode, a sun in dark mode). Which icon
// and label are visible is handled by `dark:` classes in header.astro; this only animates the
// current icon setting and the next one rising.
function switchTheme(dark) {
	const leaving = document.getElementById(dark ? "moon" : "sun");
	const arriving = document.getElementById(dark ? "sun" : "moon");
	if (!leaving || !arriving) {
		document.documentElement.classList.toggle("dark", dark);
		return;
	}

	arriving.classList.remove("setting");
	leaving.classList.remove("rising");
	leaving.classList.add("setting");

	setTimeout(() => {
		document.documentElement.classList.toggle("dark", dark);
		arriving.classList.add("rising");
	}, 500);
}

function openMobileMenu() {
	const openMenu = document.getElementById("openMenu");
	const closeMenu = document.getElementById("closeMenu");
	const menu = document.getElementById("menu");
	const background = document.getElementById("mobileMenuBackground");
	if (!openMenu || !closeMenu || !menu || !background) return;

	openMenu.classList.add("hidden");
	openMenu.setAttribute("aria-expanded", "true");
	closeMenu.classList.remove("hidden");
	menu.classList.remove("hidden");
	background.classList.add("opacity-0");
	background.classList.remove("hidden");

	setTimeout(() => {
		background.classList.remove("opacity-0");
	}, 1);
}

function closeMobileMenu() {
	const openMenu = document.getElementById("openMenu");
	const closeMenu = document.getElementById("closeMenu");
	const menu = document.getElementById("menu");
	const background = document.getElementById("mobileMenuBackground");
	if (!openMenu || !closeMenu || !menu || !background) return;

	closeMenu.classList.add("hidden");
	openMenu.classList.remove("hidden");
	openMenu.setAttribute("aria-expanded", "false");
	menu.classList.add("hidden");
	background.classList.add("hidden");
}

function init() {
	window.addEventListener("scroll", evaluateHeaderPosition, { passive: true });
	evaluateHeaderPosition();

	const darkToggle = document.getElementById("darkToggle");
	darkToggle?.addEventListener("click", () => {
		document.documentElement.classList.add("duration-300");

		// Save an explicit choice so it overrides the system setting from now on
		const nextDark = !document.documentElement.classList.contains("dark");
		try {
			localStorage.setItem("dark_mode", nextDark ? "true" : "false");
		} catch {}
		switchTheme(nextDark);
	});

	document.getElementById("openMenu")?.addEventListener("click", openMobileMenu);
	document.getElementById("closeMenu")?.addEventListener("click", closeMobileMenu);
	document.getElementById("mobileMenuBackground")?.addEventListener("click", closeMobileMenu);
	document.addEventListener("keydown", (event) => {
		if (event.key !== "Escape") return;
		const menu = document.getElementById("menu");
		if (menu && !menu.classList.contains("hidden")) closeMobileMenu();
	});
}

if (document.readyState !== "loading") {
	init();
} else {
	document.addEventListener("DOMContentLoaded", init);
}
