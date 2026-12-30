import {
	hashSeed,
	mulberry32,
	newSeed,
	pick,
	randInt,
	rngFromSeed,
	sanitizeSeed,
	shuffle,
} from "@/lib/puzzles/random";
import { describe, expect, it } from "vitest";

describe("hashSeed", () => {
	it("returns a consistent unsigned 32-bit integer", () => {
		const h1 = hashSeed("k3f9x");
		const h2 = hashSeed("k3f9x");
		expect(h1).toBe(h2);
		expect(Number.isInteger(h1)).toBe(true);
		expect(h1).toBeGreaterThanOrEqual(0);
		expect(h1).toBeLessThanOrEqual(0xffffffff);
	});

	it("produces distinct hashes for distinct seeds", () => {
		expect(hashSeed("abcde")).not.toBe(hashSeed("abcdf"));
		expect(hashSeed("seed1")).not.toBe(hashSeed("seed2"));
	});
});

describe("mulberry32 & rngFromSeed", () => {
	it("produces deterministic sequences in [0, 1)", () => {
		const a = mulberry32(42);
		const b = mulberry32(42);
		for (let i = 0; i < 20; i++) {
			const val = a();
			expect(val).toBe(b());
			expect(val).toBeGreaterThanOrEqual(0);
			expect(val).toBeLessThan(1);
		}
	});

	it("produces different sequences for different seeds", () => {
		const seqA = Array.from({ length: 5 }, rngFromSeed("alpha"));
		const seqB = Array.from({ length: 5 }, rngFromSeed("beta"));
		expect(seqA).not.toEqual(seqB);
	});
});

describe("newSeed", () => {
	it("generates a 5-character lowercase alphanumeric seed by default", () => {
		const seed = newSeed();
		expect(seed).toMatch(/^[a-z0-9]{5}$/);
	});

	it("supports custom lengths and deterministic rngs", () => {
		expect(newSeed(rngFromSeed("x"), 10)).toBe(newSeed(rngFromSeed("x"), 10));
		expect(newSeed(rngFromSeed("x"), 10)).toMatch(/^[a-z0-9]{10}$/);
	});
});

describe("sanitizeSeed", () => {
	it("accepts and lowercases 1-16 alphanumeric characters", () => {
		expect(sanitizeSeed("A1b2C3")).toBe("a1b2c3");
		expect(sanitizeSeed("x")).toBe("x");
		expect(sanitizeSeed("a".repeat(16))).toBe("a".repeat(16));
	});

	it("rejects empty, oversized, or non-alphanumeric values", () => {
		expect(sanitizeSeed(null)).toBeNull();
		expect(sanitizeSeed(undefined)).toBeNull();
		expect(sanitizeSeed("")).toBeNull();
		expect(sanitizeSeed("a".repeat(17))).toBeNull();
		expect(sanitizeSeed("bad-seed")).toBeNull();
		expect(sanitizeSeed("has space")).toBeNull();
		expect(sanitizeSeed("seed!")).toBeNull();
	});
});

describe("randInt, pick, and shuffle", () => {
	it("randInt returns integers in [0, n)", () => {
		const rng = rngFromSeed("bounds");
		for (let i = 0; i < 50; i++) {
			const val = randInt(rng, 7);
			expect(Number.isInteger(val)).toBe(true);
			expect(val).toBeGreaterThanOrEqual(0);
			expect(val).toBeLessThan(7);
		}
	});

	it("pick selects an element from the array deterministically", () => {
		const items = ["a", "b", "c", "d"] as const;
		const chosen = pick(rngFromSeed("pick"), items);
		expect(items).toContain(chosen);
		expect(chosen).toBe(pick(rngFromSeed("pick"), items));
	});

	it("shuffle permutes in place deterministically while preserving elements", () => {
		const original = [1, 2, 3, 4, 5, 6, 7, 8];
		const a = [...original];
		const b = [...original];
		const returned = shuffle(rngFromSeed("mix"), a);
		shuffle(rngFromSeed("mix"), b);

		expect(returned).toBe(a);
		expect(a).toEqual(b);
		expect([...a].sort((x, y) => x - y)).toEqual(original);
	});
});
