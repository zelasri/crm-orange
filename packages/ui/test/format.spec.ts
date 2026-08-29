import { describe, expect, it } from "bun:test";
import {
	APP_LOCALE,
	formatDay,
	formatMoney,
	formatMoneyCompact,
} from "../src/lib/format";

function plain(value: string): string {
	return value.replace(/[\s  ]+/g, " ");
}

function asLocale(locale: string, value: number, currency: string): string {
	return new Intl.NumberFormat(locale, {
		style: "currency",
		currency,
		maximumFractionDigits: 0,
	}).format(value);
}

describe("APP_LOCALE", () => {
	it("is French, and is the single place the locale is decided", () => {
		expect(APP_LOCALE).toBe("fr-FR");
	});
});

describe("formatMoney", () => {
	it("does not follow the runtime locale", () => {
		expect(asLocale("en-GB", 6_865_672, "JPY")).toBe("JP¥6,865,672");
		expect(formatMoney(686_567_200, "JPY")).not.toBe(
			asLocale("en-GB", 6_865_672, "JPY"),
		);
	});

	it("formats the currencies this CRM shows, in French", () => {
		expect(plain(formatMoney(100_000, "MAD"))).toBe("1 000 MAD");
		expect(plain(formatMoney(100_000, "EUR"))).toBe("1 000 €");
		expect(plain(formatMoney(6_300_000, "USD"))).toBe("63 000 $US");
	});

	it("keeps compact formatting locale-independent too", () => {
		expect(plain(formatMoneyCompact(686_567_200, "JPY"))).toBe("6,9 M JPY");
	});

	it("falls back to USD for a malformed currency code", () => {
		expect(plain(formatMoney(100_000, "not-a-code"))).toBe("1 000 $US");
	});
});

describe("formatDay", () => {
	it("writes the month in French", () => {
		expect(formatDay("2026-08-29")).toBe("29 août 2026");
	});

	it("returns a dash when there is no date", () => {
		expect(formatDay(null)).toBe("—");
	});
});
