import { describe, expect, it } from "bun:test";
import { requiredSubscriptionDocuments } from "../src/subscription-documents";

describe("requiredSubscriptionDocuments", () => {
	it("asks a particulier for the CIN, the RIB and the contract", () => {
		expect([...requiredSubscriptionDocuments("B2C")]).toEqual([
			"CIN_RECTO",
			"CIN_VERSO",
			"RIB",
			"CONTRACT_SIGNED",
		]);
	});

	it("asks an entreprise for the registre de commerce and the ICE as well", () => {
		const b2b = requiredSubscriptionDocuments("B2B");

		expect(b2b).toContain("REGISTRE_COMMERCE");
		expect(b2b).toContain("ICE_ATTESTATION");
		expect(b2b).toContain("CIN_RECTO");
		expect(b2b).toHaveLength(6);
	});

	it("never asks a particulier for company papers", () => {
		const b2c = requiredSubscriptionDocuments("B2C");

		expect(b2c).not.toContain("REGISTRE_COMMERCE");
		expect(b2c).not.toContain("ICE_ATTESTATION");
	});
});
