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

export const QUALIFICATION_NEED_LABELS: Record<string, string> = {
	INTERNET: "Internet",
	MOBILE: "Mobile",
	BOX: "Box",
};

export const PRODUCT_INTEREST_LABELS: Record<string, string> = {
	FIBRE: "Fibre",
	ADSL: "ADSL",
	DAR_BOX: "Dar Box",
	FORFAIT_MOBILE: "Forfait mobile",
	FLOTTE_MOBILE: "Flotte mobile",
	LIGNE_FIXE: "Ligne fixe",
};

export const ELIGIBILITY_LABELS: Record<string, string> = {
	FIBRE: "Fibre",
	ADSL: "ADSL",
	BOX_4G: "Box 4G",
	NOT_ELIGIBLE: "Non éligible",
};

export const TEMPERATURE_LABELS: Record<string, string> = {
	HOT: "Chaud",
	WARM: "Tiède",
	COLD: "Froid",
};

export const TEMPERATURE_TONES: Record<string, StatusTone> = {
	HOT: "error",
	WARM: "warning",
	COLD: "info",
};

export const DOCUMENT_TYPE_LABELS: Record<string, string> = {
	CIN_RECTO: "CIN — recto",
	CIN_VERSO: "CIN — verso",
	RIB: "RIB",
	REGISTRE_COMMERCE: "Registre de commerce",
	ICE_ATTESTATION: "Attestation ICE",
	CONTRACT_SIGNED: "Contrat signé",
	OTHER: "Autre",
};

export const DOCUMENT_STATUS_LABELS: Record<string, string> = {
	REQUIRED: "Requise",
	RECEIVED: "Reçue",
	VALIDATED: "Validée",
	REJECTED: "Rejetée",
};

export const DOCUMENT_STATUS_TONES: Record<string, StatusTone> = {
	REQUIRED: "neutral",
	RECEIVED: "info",
	VALIDATED: "success",
	REJECTED: "error",
};

export const CONSENT_PURPOSE_LABELS: Record<string, string> = {
	DATA_PROCESSING: "Traitement des données",
	ID_DOCUMENT: "Pièce d'identité",
	EMAIL_MARKETING: "E-mails marketing",
	SMS_MARKETING: "SMS marketing",
	WHATSAPP: "WhatsApp",
};
