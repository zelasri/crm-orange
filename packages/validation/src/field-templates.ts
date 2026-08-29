export type FieldTemplate = {
	label: string;
	type: "SELECT" | "USER" | "NUMBER";
	options?: readonly string[];
};

export const FIELD_TEMPLATES = {
	COMPANY: [
		{ label: "ICE", type: "NUMBER" },
		{ label: "IF", type: "NUMBER" },
		{ label: "RC", type: "NUMBER" },
		{
			label: "Secteur",
			type: "SELECT",
			options: ["Commerce", "Restauration", "Services", "Industrie", "Autre"],
		},
		{ label: "Effectif", type: "NUMBER" },
		{ label: "Commercial", type: "USER" },
	],
	CONTACT: [],
	DEAL: [],
} satisfies Record<"COMPANY" | "CONTACT" | "DEAL", readonly FieldTemplate[]>;
