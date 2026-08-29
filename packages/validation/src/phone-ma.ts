const NATIONAL_PREFIXES = ["5", "6", "7"];

export function normaliseMoroccanPhone(
	input: string | null | undefined,
): string | null {
	if (!input) return null;

	const digits = input.replace(/\D/g, "");
	if (digits.length === 0) return null;

	let national: string;

	if (digits.startsWith("00212")) {
		national = digits.slice(5);
	} else if (digits.startsWith("212")) {
		national = digits.slice(3);
	} else if (digits.startsWith("0")) {
		national = digits.slice(1);
	} else {
		national = digits;
	}

	if (national.length !== 9) return null;
	if (!NATIONAL_PREFIXES.includes(national[0] ?? "")) return null;

	return `+212${national}`;
}
