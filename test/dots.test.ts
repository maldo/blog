import {
	type PathMeasurer,
	buildDots,
	dotsSettingsToParams,
	isModeAvailable,
	labelsFor,
	parseDotsSettings,
	placeLabels,
	renderDotsSvg,
	samplePath,
} from "@/lib/puzzles/dots";
import { SHAPE_BOX, findShape, shapes } from "@/lib/puzzles/shapes";
import { describe, expect, it } from "vitest";

/** Pure geometric circle measurer for Node tests (no DOM SVGPathElement needed). */
const circleMeasurer: PathMeasurer = () => {
	const r = 200;
	const cx = SHAPE_BOX / 2;
	const cy = SHAPE_BOX / 2;
	const length = 2 * Math.PI * r;
	return {
		length,
		pointAt: (distance) => {
			const angle = (distance / length) * 2 * Math.PI;
			return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
		},
	};
};

describe("shapes", () => {
	it("contains 20 unique, single-closed-path shapes", () => {
		expect(shapes).toHaveLength(20);
		const ids = new Set<string>();
		for (const shape of shapes) {
			expect(shape.id).toBeTruthy();
			expect(shape.label).toBeTruthy();
			expect(ids.has(shape.id)).toBe(false);
			ids.add(shape.id);

			expect(shape.path.startsWith("M")).toBe(true);
			expect(shape.path.endsWith("Z")).toBe(true);
			expect(shape.path.match(/M/g)).toHaveLength(1);
		}
	});

	it("findShape resolves known ids and ignores unknown ones", () => {
		expect(findShape("star")?.label).toBe("Star");
		expect(findShape("ice-cream")?.label).toBe("Ice Cream");
		expect(findShape("nope")).toBeUndefined();
		expect(findShape(null)).toBeUndefined();
	});
});

describe("numbering modes", () => {
	it("caps alphabet mode at 26 dots", () => {
		expect(isModeAvailable("alphabet", 10)).toBe(true);
		expect(isModeAvailable("alphabet", 25)).toBe(true);
		expect(isModeAvailable("alphabet", 26)).toBe(true);
		expect(isModeAvailable("alphabet", 50)).toBe(false);
		expect(isModeAvailable("count", 100)).toBe(true);
	});

	it("generates expected labels for every mode", () => {
		expect(labelsFor("count", 5)).toEqual(["1", "2", "3", "4", "5"]);
		expect(labelsFor("skip2", 4)).toEqual(["2", "4", "6", "8"]);
		expect(labelsFor("skip5", 4)).toEqual(["5", "10", "15", "20"]);
		expect(labelsFor("alphabet", 4)).toEqual(["A", "B", "C", "D"]);
		expect(labelsFor("backwards", 4)).toEqual(["4", "3", "2", "1"]);
	});
});

describe("dots settings", () => {
	it("round-trips valid settings through URLSearchParams", () => {
		const input = {
			seed: "d0t5a",
			shape: "heart",
			dots: 25,
			mode: "alphabet" as const,
		};
		expect(parseDotsSettings(dotsSettingsToParams(input), "fallback")).toEqual(input);
	});

	it("falls back on invalid params and disables alphabet above 26 dots", () => {
		const fallback = parseDotsSettings(
			new URLSearchParams("seed=!!&shape=bad&dots=13&mode=bad"),
			"def01"
		);
		expect(fallback).toEqual({
			seed: "def01",
			shape: "random",
			dots: 25,
			mode: "count",
		});

		const over = parseDotsSettings(new URLSearchParams("dots=50&mode=alphabet"), "def01");
		expect(over.dots).toBe(50);
		expect(over.mode).toBe("count");
	});
});

describe("samplePath, placeLabels, and buildDots", () => {
	it("samples evenly spaced points without repeating the first point", () => {
		const points = samplePath("M0 0Z", 4, circleMeasurer);
		expect(points).toHaveLength(4);
		expect(points[0].x).toBeCloseTo(500);
		expect(points[0].y).toBeCloseTo(300);
		expect(points[1].x).toBeCloseTo(300);
		expect(points[1].y).toBeCloseTo(500);
		expect(points[2].x).toBeCloseTo(100);
		expect(points[2].y).toBeCloseTo(300);
		expect(points[3].x).toBeCloseTo(300);
		expect(points[3].y).toBeCloseTo(100);
	});

	it("keeps labels in bounds without overlapping labels or dots", () => {
		for (const count of [10, 25]) {
			const points = samplePath("M0 0Z", count, circleMeasurer);
			const labels = labelsFor("count", count);
			const layout = count <= 10 ? { fontSize: 24, radius: 7 } : { fontSize: 19, radius: 5.5 };
			const dots = placeLabels(points, labels, layout);

			expect(dots).toHaveLength(count);
			for (let i = 0; i < dots.length; i++) {
				const a = dots[i];
				expect(a.lx - a.lw / 2).toBeGreaterThanOrEqual(0);
				expect(a.lx + a.lw / 2).toBeLessThanOrEqual(SHAPE_BOX);
				expect(a.ly - a.lh / 2).toBeGreaterThanOrEqual(0);
				expect(a.ly + a.lh / 2).toBeLessThanOrEqual(SHAPE_BOX);

				for (let j = i + 1; j < dots.length; j++) {
					const b = dots[j];
					const overlapX = (a.lw + b.lw) / 2 - Math.abs(a.lx - b.lx);
					const overlapY = (a.lh + b.lh) / 2 - Math.abs(a.ly - b.ly);
					expect(overlapX <= 0 || overlapY <= 0).toBe(true);
				}

				for (const p of points) {
					const overlapX = (a.lw + layout.radius * 2) / 2 - Math.abs(a.lx - p.x);
					const overlapY = (a.lh + layout.radius * 2) / 2 - Math.abs(a.ly - p.y);
					expect(overlapX <= 0 || overlapY <= 0).toBe(true);
				}
			}
		}
	});

	it("buildDots is deterministic and respects dot count and bounds", () => {
		const settings = parseDotsSettings(
			new URLSearchParams("seed=dot99&shape=random&dots=25&mode=skip2"),
			"fallback"
		);
		const p1 = buildDots(settings, circleMeasurer);
		const p2 = buildDots(settings, circleMeasurer);

		expect(p1.shape.id).toBe(p2.shape.id);
		expect(p1.dots).toEqual(p2.dots);
		expect(p1.dots).toHaveLength(25);
		expect(p1.dots[0].label).toBe("2");
		for (const d of p1.dots) {
			expect(d.x).toBeGreaterThanOrEqual(0);
			expect(d.x).toBeLessThanOrEqual(SHAPE_BOX);
			expect(d.y).toBeGreaterThanOrEqual(0);
			expect(d.y).toBeLessThanOrEqual(SHAPE_BOX);
		}
	});
});

describe("renderDotsSvg", () => {
	it("renders puzzle and answer key SVGs", () => {
		const puzzle = buildDots(
			parseDotsSettings(new URLSearchParams("seed=svg1&shape=star&dots=10&mode=count"), "fallback"),
			circleMeasurer
		);
		const sheet = renderDotsSvg(puzzle);
		const key = renderDotsSvg(puzzle, true);

		expect(sheet).toMatch(/^<svg[\s\S]*<\/svg>$/);
		expect(sheet).toContain('aria-label="Connect the dots puzzle"');
		expect(sheet.match(/<circle /g)).toHaveLength(puzzle.dots.length + 1);
		expect(sheet).not.toContain('stroke="#cbd5e1"');
		for (const dot of puzzle.dots) {
			expect(sheet).toContain(`>${dot.label}</text>`);
		}

		expect(key).toContain('aria-label="Finished picture"');
		expect(key).toContain('stroke="#cbd5e1"');
	});
});
