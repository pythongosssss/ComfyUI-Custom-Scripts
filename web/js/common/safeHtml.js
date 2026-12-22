import { $el } from "../../../../scripts/ui.js";

// Descriptions come from model files and from Civitai, so they are untrusted. DOMParser builds an inert document
// (no scripts, no event handlers, no image loads) and only the tags below are recreated, without their attributes.
const ALLOWED = new Set(
	"A B BLOCKQUOTE BR CODE DIV EM H1 H2 H3 H4 H5 H6 HR I LI OL P PRE S SPAN STRONG U UL".split(" ")
);
const DROPPED = new Set("SCRIPT STYLE TEMPLATE NOSCRIPT IFRAME OBJECT EMBED SVG MATH".split(" "));

function copyChildren(from, to) {
	for (const node of from.childNodes) {
		if (node.nodeType === Node.TEXT_NODE) {
			to.append(node.data);
			continue;
		}
		const tag = node.nodeName.toUpperCase();
		if (node.nodeType !== Node.ELEMENT_NODE || DROPPED.has(tag)) continue;
		if (!ALLOWED.has(tag)) {
			copyChildren(node, to);
			continue;
		}
		const el = document.createElement(tag);
		if (tag === "A") {
			const href = node.getAttribute("href") ?? "";
			if (/^https?:\/\//i.test(href)) {
				el.href = href;
				el.target = "_blank";
				el.rel = "noopener noreferrer";
			}
		}
		copyChildren(node, el);
		to.append(el);
	}
}

export function safeHtml(html, props = {}) {
	const el = $el("div", props);
	copyChildren(new DOMParser().parseFromString(String(html ?? ""), "text/html").body, el);
	return el;
}
