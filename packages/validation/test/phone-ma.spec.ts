import { describe, expect, it } from "bun:test";
import { normaliseMoroccanPhone } from "../src/phone-ma";

describe("normaliseMoroccanPhone", () => {
	it("normalises every way a Moroccan mobile is written", () => {
		const expected = "+212612345678";
		expect(normaliseMoroccanPhone("0612345678")).toBe(expected);
		expect(normaliseMoroccanPhone("06 12 34 56 78")).toBe(expected);
		expect(normaliseMoroccanPhone("06-12-34-56-78")).toBe(expected);
		expect(normaliseMoroccanPhone("+212612345678")).toBe(expected);
		expect(normaliseMoroccanPhone("00212612345678")).toBe(expected);
		expect(normaliseMoroccanPhone("212612345678")).toBe(expected);
		expect(normaliseMoroccanPhone("612345678")).toBe(expected);
	});

	it("accepts the 07 mobile range and 05 landlines", () => {
		expect(normaliseMoroccanPhone("0712345678")).toBe("+212712345678");
		expect(normaliseMoroccanPhone("0522123456")).toBe("+212522123456");
	});

	it("rejects what is not a Moroccan number", () => {
		expect(normaliseMoroccanPhone("0812345678")).toBeNull();
		expect(normaliseMoroccanPhone("061234567")).toBeNull();
		expect(normaliseMoroccanPhone("+33612345678")).toBeNull();
		expect(normaliseMoroccanPhone("pas un numero")).toBeNull();
		expect(normaliseMoroccanPhone("")).toBeNull();
		expect(normaliseMoroccanPhone(null)).toBeNull();
		expect(normaliseMoroccanPhone(undefined)).toBeNull();
	});
});
