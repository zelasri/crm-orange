import type { StatusTone } from "@crm/ui/components/status-indicator";

// Source unique des libellés français pour les enums de préqualification et
// du dossier de souscription. Utilisé par contact-sheet.tsx et deal-sheet.tsx :
// une valeur ajoutée ici s'affiche partout, sans la dupliquer par fiche.
//
// Ces mêmes valeurs d'enum sont produites côté n8n (workflow
// « [CRM] Orange — Widget site web »), qui ne peut pas importer ce fichier —
// runtime différent, dépôt différent. Si un enum change ici
// (packages/db/prisma/schema.prisma), le mettre à jour aussi dans le prompt
// d'extraction du workflow. Une valeur inconnue s'affiche telle quelle
// (repli sur la valeur brute) plutôt que de faire échouer l'écran.

export const QUALIFICATION_NEED_LABELS = {
	INTERNET: "Internet",
	MOBILE: "Mobile",
	BOX: "Box",
} satisfies Record<string, string>;

export const PRODUCT_INTEREST_LABELS = {
	FIBRE: "Fibre",
	ADSL: "ADSL",
	DAR_BOX: "Dar Box",
	FORFAIT_MOBILE: "Forfait mobile",
	FLOTTE_MOBILE: "Flotte mobile",
	LIGNE_FIXE: "Ligne fixe",
} satisfies Record<string, string>;

export const ELIGIBILITY_LABELS = {
	FIBRE: "Fibre",
	ADSL: "ADSL",
	BOX_4G: "Box 4G",
	NOT_ELIGIBLE: "Non éligible",
} satisfies Record<string, string>;

export const TEMPERATURE_LABELS = {
	HOT: "Chaud",
	WARM: "Tiède",
	COLD: "Froid",
} satisfies Record<string, string>;

export const TEMPERATURE_TONES = {
	HOT: "error",
	WARM: "warning",
	COLD: "info",
} satisfies Record<string, StatusTone>;

export const DOCUMENT_TYPE_LABELS = {
	CIN_RECTO: "CIN — recto",
	CIN_VERSO: "CIN — verso",
	RIB: "RIB",
	REGISTRE_COMMERCE: "Registre de commerce",
	ICE_ATTESTATION: "Attestation ICE",
	CONTRACT_SIGNED: "Contrat signé",
	OTHER: "Autre",
} satisfies Record<string, string>;

export const DOCUMENT_STATUS_LABELS = {
	REQUIRED: "Requise",
	RECEIVED: "Reçue",
	VALIDATED: "Validée",
	REJECTED: "Rejetée",
} satisfies Record<string, string>;

export const DOCUMENT_STATUS_TONES = {
	REQUIRED: "neutral",
	RECEIVED: "info",
	VALIDATED: "success",
	REJECTED: "error",
} satisfies Record<string, StatusTone>;

export const CONSENT_PURPOSE_LABELS = {
	DATA_PROCESSING: "Traitement des données",
	ID_DOCUMENT: "Pièce d'identité",
	EMAIL_MARKETING: "E-mails marketing",
	SMS_MARKETING: "SMS marketing",
	WHATSAPP: "WhatsApp",
} satisfies Record<string, string>;

// Ces maps ont des clés fixes (les enums Prisma), mais l'API renvoie ces
// champs en `string` nue (voir le commentaire ci-dessus). Ces accesseurs
// encapsulent la conversion `string` -> clé de map au point d'usage, plutôt
// que de retyper les maps elles-mêmes en `Record<string, string>` (ce que
// lint:slop refuse : ça jetterait l'évidence de type des clés connues).
export function enumLabel(
	labels: Record<string, string>,
	value: string | null | undefined,
): string | null {
	if (value === null || value === undefined) return null;
	return labels[value] ?? value;
}

export function enumTone(
	tones: Record<string, StatusTone>,
	value: string | null | undefined,
): StatusTone {
	if (value === null || value === undefined) return "neutral";
	return tones[value] ?? "neutral";
}
