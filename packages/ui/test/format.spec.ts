import { describe, expect, it } from "bun:test";
import { formatMoney, formatMoneyCompact } from "../src/lib/format";

const NBSP = " ";

function asLocale(locale: string, value: number, currency: string): string {
	return new Intl.NumberFormat(locale, {
		style: "currency",
		currency,
		maximumFractionDigits: 0,
	}).format(value);
}

describe("formatMoney", () => {
	it("renders JPY the same way whatever the browser locale is", () => {
		expect(formatMoney(686_567_200, "JPY")).toBe("¥6,865,672");
	});

	it("does not follow the runtime locale", () => {
		expect(asLocale("en-GB", 6_865_672, "JPY")).toBe("JP¥6,865,672");
		expect(formatMoney(686_567_200, "JPY")).not.toBe(
			asLocale("en-GB", 6_865_672, "JPY"),
		);
	});

	it("formats the currencies this CRM actually shows", () => {
		expect(formatMoney(100_000, "USD")).toBe("$1,000");
		expect(formatMoney(100_000, "EUR")).toBe("€1,000");
		expect(formatMoney(100_000, "MAD")).toBe(`MAD${NBSP}1,000`);
	});

	it("keeps compact formatting locale-independent too", () => {
		expect(formatMoneyCompact(686_567_200, "JPY")).toBe("¥6.9M");
	});

	it("falls back to USD for a malformed currency code", () => {
		expect(formatMoney(100_000, "not-a-code")).toBe("$1,000");
	});
});
