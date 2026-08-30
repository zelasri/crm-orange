export type SubscriptionDocumentType =
	| "CIN_RECTO"
	| "CIN_VERSO"
	| "RIB"
	| "REGISTRE_COMMERCE"
	| "ICE_ATTESTATION"
	| "CONTRACT_SIGNED"
	| "OTHER";

export type SubscriptionCustomerType = "B2C" | "B2B";

const B2C: readonly SubscriptionDocumentType[] = [
	"CIN_RECTO",
	"CIN_VERSO",
	"RIB",
	"CONTRACT_SIGNED",
];

const B2B: readonly SubscriptionDocumentType[] = [
	"REGISTRE_COMMERCE",
	"ICE_ATTESTATION",
	"CIN_RECTO",
	"CIN_VERSO",
	"RIB",
	"CONTRACT_SIGNED",
];

export function requiredSubscriptionDocuments(
	customerType: SubscriptionCustomerType,
): readonly SubscriptionDocumentType[] {
	return customerType === "B2B" ? B2B : B2C;
}
