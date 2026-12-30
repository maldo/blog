import { beforeEach, describe, expect, it, vi } from "vitest";

const { getCollectionMock } = vi.hoisted(() => ({
	getCollectionMock: vi.fn(),
}));
vi.mock("astro:content", () => ({
	getCollection: getCollectionMock,
}));

import { type Post, formatDate, getSortedPosts, postDate, postUrl, readingTime } from "@/lib/posts";

function makePost(overrides: {
	id: string;
	pubDatetime: string | Date;
	body?: string;
}): Post {
	return {
		id: overrides.id,
		body: overrides.body,
		data: {
			title: overrides.id,
			description: "desc",
			pubDatetime: overrides.pubDatetime,
		},
	} as Post;
}

describe("posts helpers", () => {
	beforeEach(() => {
		getCollectionMock.mockReset();
	});

	it("postDate handles Date instances and ISO strings", () => {
		const date = new Date("2025-06-15T12:00:00Z");
		expect(postDate(makePost({ id: "a", pubDatetime: date })).getTime()).toBe(date.getTime());
		expect(postDate(makePost({ id: "b", pubDatetime: "2023-01-06T15:22:00Z" })).toISOString()).toBe(
			"2023-01-06T15:22:00.000Z"
		);
	});

	it("postUrl formats /post/<year>/<id>", () => {
		expect(postUrl(makePost({ id: "hello-world", pubDatetime: "2023-01-06T15:22:00Z" }))).toBe(
			"/post/2023/hello-world"
		);
	});

	it("formatDate returns YYYY-MM-DD", () => {
		expect(formatDate(new Date("2023-01-06T15:22:00Z"))).toBe("2023-01-06");
	});

	it("readingTime returns at least 1 minute and scales around 200 wpm", () => {
		expect(readingTime(makePost({ id: "empty", pubDatetime: "2023-01-01", body: "" }))).toBe(1);
		expect(readingTime(makePost({ id: "undef", pubDatetime: "2023-01-01" }))).toBe(1);
		expect(
			readingTime(
				makePost({
					id: "long",
					pubDatetime: "2023-01-01",
					body: Array.from({ length: 600 }, () => "word").join(" "),
				})
			)
		).toBe(3);
	});

	it("getSortedPosts orders posts newest first", async () => {
		getCollectionMock.mockResolvedValue([
			makePost({ id: "old", pubDatetime: "2022-05-01T00:00:00Z" }),
			makePost({ id: "newest", pubDatetime: "2025-11-10T00:00:00Z" }),
			makePost({ id: "middle", pubDatetime: new Date("2024-02-20T00:00:00Z") }),
		]);

		const sorted = await getSortedPosts();
		expect(sorted.map((p) => p.id)).toEqual(["newest", "middle", "old"]);
		expect(getCollectionMock).toHaveBeenCalledWith("blog");
	});
});
