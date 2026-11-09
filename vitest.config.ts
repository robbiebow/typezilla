import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		include: [
			"packages/shared/test/**/*.test.ts",
			"apps/server/test/unit/**/*.test.ts",
			"apps/web/test/**/*.test.ts",
		],
	},
});
