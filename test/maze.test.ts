import {
	type Algorithm,
	E,
	MAX_SIZE,
	MIN_SIZE,
	N,
	S,
	W,
	bfs,
	buildMaze,
	generateMaze,
	mazeHeading,
	parseSettings,
	pickFinish,
	renderMazeSvg,
	settingsToParams,
	solvePath,
	step,
} from "@/lib/puzzles/maze";
import { rngFromSeed } from "@/lib/puzzles/random";
import { characters, findTheme, landscapes } from "@/lib/puzzles/themes";
import { describe, expect, it } from "vitest";

const ALGOS: Algorithm[] = ["backtracker", "prim", "wilson"];
const SIZES = [5, 8, 12];

function countUndirectedPassages(cols: number, rows: number, passages: Uint8Array): number {
	let edges = 0;
	for (let y = 0; y < rows; y++) {
		for (let x = 0; x < cols; x++) {
			const open = passages[y * cols + x];
			if (open & E) edges++;
			if (open & S) edges++;
		}
	}
	return edges;
}

describe("generateMaze", () => {
	for (const algo of ALGOS) {
		for (const size of SIZES) {
			it(`builds a valid spanning tree for ${algo} (${size}x${size})`, () => {
				const maze = generateMaze(size, size, algo, rngFromSeed(`${algo}-${size}`));
				const total = size * size;

				for (let y = 0; y < size; y++) {
					for (let x = 0; x < size; x++) {
						const i = y * size + x;
						const open = maze.passages[i];

						// Outer boundary must remain closed.
						if (y === 0) expect(open & N).toBe(0);
						if (y === size - 1) expect(open & S).toBe(0);
						if (x === 0) expect(open & W).toBe(0);
						if (x === size - 1) expect(open & E).toBe(0);

						// Passages must be symmetric.
						if (x < size - 1) {
							expect(Boolean(open & E)).toBe(Boolean(maze.passages[i + 1] & W));
						}
						if (y < size - 1) {
							expect(Boolean(open & S)).toBe(Boolean(maze.passages[i + size] & N));
						}
					}
				}

				const { dist } = bfs(maze, 0);
				for (let i = 0; i < total; i++) {
					expect(dist[i]).toBeGreaterThanOrEqual(0);
				}
				expect(countUndirectedPassages(size, size, maze.passages)).toBe(total - 1);
			});
		}
	}
});

describe("step, solvePath, and pickFinish", () => {
	it("moves only through open passages and stays inside the grid", () => {
		const maze = generateMaze(6, 6, "backtracker", rngFromSeed("step-test"));
		expect(step(maze, 0, N)).toBe(-1);
		expect(step(maze, 0, W)).toBe(-1);

		const openEast = Boolean(maze.passages[0] & E);
		expect(step(maze, 0, E)).toBe(openEast ? 1 : -1);
	});

	it("finds the shortest valid path with solvePath", () => {
		const maze = generateMaze(10, 10, "prim", rngFromSeed("solve-test"));
		const finish = pickFinish(maze, 0, "far");
		const { dist } = bfs(maze, 0);
		const path = solvePath(maze, 0, finish);

		expect(path[0]).toBe(0);
		expect(path.at(-1)).toBe(finish);
		expect(path.length - 1).toBe(dist[finish]);

		for (let i = 0; i < path.length - 1; i++) {
			const from = path[i];
			const to = path[i + 1];
			const neighbors = [N, E, S, W].map((d) => step(maze, from, d));
			expect(neighbors).toContain(to);
		}
	});

	it("pickFinish supports far and near modes", () => {
		const maze = generateMaze(12, 12, "wilson", rngFromSeed("finish-test"));
		const { dist } = bfs(maze, 0);
		const maxDist = Math.max(...dist);

		const far = pickFinish(maze, 0, "far");
		const near = pickFinish(maze, 0, "near");

		expect(dist[far]).toBe(maxDist);
		expect(near).not.toBe(0);
		expect(dist[near]).toBeGreaterThan(0);
		expect(dist[near]).toBeLessThan(dist[far]);
	});
});

describe("settings and buildMaze", () => {
	it("round-trips valid settings through URLSearchParams", () => {
		const input = {
			seed: "z9x2q",
			age: "7-9" as const,
			size: 15,
			algo: "prim" as const,
			char: "dragon",
			place: "space",
		};
		const parsed = parseSettings(settingsToParams(input), "fallback");
		expect(parsed).toEqual(input);
	});

	it("falls back to defaults and clamps out-of-range sizes", () => {
		const fallback = parseSettings(new URLSearchParams("age=bad&algo=bad&seed=!!"), "abc12");
		expect(fallback.seed).toBe("abc12");
		expect(fallback.age).toBe("5-6");
		expect(fallback.size).toBe(8);
		expect(fallback.algo).toBe("backtracker");

		const small = parseSettings(new URLSearchParams("size=1"), "abc12");
		const large = parseSettings(new URLSearchParams("size=999"), "abc12");
		expect(small.size).toBe(MIN_SIZE);
		expect(large.size).toBe(MAX_SIZE);
	});

	it("picks themes deterministically from the seed", () => {
		const a = parseSettings(new URLSearchParams("seed=magic"), "fallback");
		const b = parseSettings(new URLSearchParams("seed=magic"), "fallback");
		expect(a.char).toBe(b.char);
		expect(a.place).toBe(b.place);
	});

	it("builds deterministic puzzles and readable headings", () => {
		const settings = parseSettings(
			new URLSearchParams("seed=puz01&age=3-4&char=unicorn&place=castle"),
			"fallback"
		);
		const p1 = buildMaze(settings);
		const p2 = buildMaze(settings);
		expect(p1.maze.passages).toEqual(p2.maze.passages);
		expect(p1.solution).toEqual(p2.solution);
		expect(p1.wide).toBe(true);
		expect(mazeHeading(p1)).toBe("Help the 🦄 unicorn get to the 🏰 castle!");
	});
});

describe("renderMazeSvg and findTheme", () => {
	it("renders valid SVG with or without answer key and wide walls", () => {
		const puzzle = buildMaze(
			parseSettings(new URLSearchParams("seed=svg01&age=3-4&char=cat&place=forest"), "fallback")
		);
		const unsolved = renderMazeSvg(puzzle);
		const solved = renderMazeSvg(puzzle, true);

		expect(unsolved).toMatch(/^<svg[\s\S]*<\/svg>$/);
		expect(unsolved).toContain('aria-label="Maze"');
		expect(unsolved).not.toContain("<polyline");
		expect(unsolved).toContain('stroke-width="10"');
		expect(unsolved).toContain(puzzle.character.emoji);
		expect(unsolved).toContain(puzzle.landscape.emoji);

		expect(solved).toContain('aria-label="Solved maze"');
		expect(solved).toContain("<polyline");
	});

	it("looks up themes safely", () => {
		expect(findTheme(characters, "robot")?.label).toBe("Robot");
		expect(findTheme(landscapes, "candy-land")?.label).toBe("Candy Land");
		expect(findTheme(characters, "unknown")).toBeUndefined();
		expect(findTheme(characters, null)).toBeUndefined();
		expect(findTheme(characters, undefined)).toBeUndefined();
	});
});
