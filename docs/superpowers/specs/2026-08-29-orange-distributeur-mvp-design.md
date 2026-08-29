# CRM distributeur Orange Maroc — MVP design

Date: 2026-08-29
Status: draft, awaiting approval
Branch: `feat/orange-mvp`

## What this is

The customer is a **Distributeur Agréé Orange Maroc**. It resells the Orange
catalogue: fibre, ADSL, Dar Box 4G/5G and mobile to particuliers; fibre pro,
flottes mobiles and lignes fixes to commerces and entreprises. It sells through
boutiques and through porte-à-porte.

This document specifies the first build: prequalification by an AI agent, and the
internal process that carries a lead from first contact to a ligne activée.

One deployment per distributor. No tenant column. The repo already assumes this.

## The two facts that shape everything

**The revenue event is the activation, not the signature.** The distributor is paid
per ligne activée and clawed back when a line never activates or churns early. A
CRM that treats a signed contract as a win measures the wrong thing.

**Éligibilité is a fact about an address that we cannot observe.** There is no
Orange API. A human checks the portal. The agent therefore collects and normalises
the address and raises a task; it never states whether fibre is available.

## Lead and Client are one record

`Contact` already persists across the whole lifecycle with its source, its
activities, its emails and its owner. A separate `Lead` table would fork that
history in two and lose the acquisition source at the moment of conversion, which
is precisely what the analytics need.

```
Contact.lifecycleStatus:  LEAD → QUALIFIED → CUSTOMER
                                    └────────→ LOST
```

The record id never changes. `Contact #123` is a lead on Monday and a client in
March, with one timeline.

## The model

| Concept | Where it lives | Cost |
| --- | --- | --- |
| Lead, Client | `Contact` + `lifecycleStatus`, `customerType`, `leadSource` | 3 columns |
| Company: ICE, IF, RC, secteur, effectif | `Company` + custom fields | none |
| Company → plusieurs contacts | `Company.contacts` | none |
| Opportunity | `Deal` | stages rewritten |
| Closing → Activation | `DealStage` migration | one enum |
| Follow-up | `Activity`, `AgentTask` | none |
| Documents: CIN, RIB, RC | `SubscriptionDocument` | one model |
| **Prequalification** | **`Qualification`** | one model |

Two new models, one enum migration, three columns. ICE, IF and RC are custom
fields rather than columns so the distributor edits them without a migration.

### DealStage

```
PROSPECT → QUALIFIED → DOSSIER_COMPLETE → SIGNED → SUBMITTED_TO_ORANGE → ACTIVATED
                                                              ├──→ REJECTED
                                                              └──→ CANCELLED
```

This replaces the seven B2B sales stages. It is a breaking enum change: the
dashboard, the seed and the existing specs all reference the old values. Every
consumer is rewritten in the same migration.

`ACTIVATED` is the only won stage. `SIGNED` is not a win.

### Qualification

`contactId`, nullable `dealId`, `customerType` (B2C, B2B), `need`,
`productInterest`, `addressRaw`, `addressNormalised`, `city`,
`eligibility` (UNKNOWN, PENDING_CHECK, FIBRE, ADSL, BOX_4G, NOT_ELIGIBLE),
`eligibilityCheckedAt`, `eligibilityCheckedBy`, `urgency`, `currentProvider`,
`budget`, `intent`, `score`, `notes`, `source`, `completedAt`.

`dealId` is nullable on purpose. The agent qualifies before anyone knows whether
this is an opportunity. A qualification concluding *not a real prospect* is kept
with no deal attached — the analytics stay complete and the pipeline stays clean.

### SubscriptionDocument

`dealId`, `type` (CIN_RECTO, CIN_VERSO, RIB, REGISTRE_COMMERCE, ICE_ATTESTATION,
CONTRACT_SIGNED, OTHER), `status` (REQUIRED, RECEIVED, VALIDATED, REJECTED),
`fileUrl`, `validatedAt`.

Which documents are required is a pure function of `customerType`. B2C: CIN recto,
CIN verso, RIB. B2B: registre de commerce, attestation ICE, CIN of the signatory,
RIB. `DOSSIER_COMPLETE` fires when all of them are VALIDATED.

## The prequalification agent

Its job is your point 6, and nothing more: *is this a real prospect, what do they
need, can we offer them something.*

**B2C flow:**

```
besoin ?           internet · mobile · box
       ↓
adresse ?          collected verbatim, then normalised
       ↓
ville ?
       ↓
déjà client Orange ?
       ↓
besoin immédiat ?
       ↓
informations complémentaires
```

**B2B differs in one way that matters.** The agent asks for the raison sociale and
the ICE, matches or creates the `Company`, and attaches the contact to it. A flotte
mobile is quoted per number of lines, so it asks how many collaborateurs. It never
quotes a price.

**What the agent must never do:**

- State that an address is eligible. It sets `eligibility = PENDING_CHECK` and
  creates an `AgentTask` titled « vérifier éligibilité ». A human answers from the
  Orange portal and the answer is written back.
- Quote a tariff. Orange's catalogue and its promotions change without notice, and
  a wrong price given by a distributor's bot is the distributor's problem.
- Promise an installation date.

This is the repo's existing rule — tools report what they observed, never a
confidence score — applied to a domain where being confidently wrong costs a visit.

**Score is stored, not computed by the CRM in this build.** The qualification
agent writes it with its source and its timestamp, exactly as with the n8n case.

## Éligibilité as a human loop

```
agent normalises the address
        ▼
Qualification.eligibility = PENDING_CHECK
        ▼
AgentTask « vérifier éligibilité » assigned to a boutique or the back-office
        ▼
human checks the Orange portal, answers in one click
        ▼
eligibility written, checkedAt and checkedBy recorded
        ▼
FIBRE or ADSL or BOX_4G → Deal created, stage QUALIFIED
NOT_ELIGIBLE            → Contact.lifecycleStatus = LOST, reason recorded
```

Recording `eligibilityCheckedBy` and `eligibilityCheckedAt` is what later tells the
distributor how long this loop takes — and whether it is worth paying Orange for
API access.

## Measurement

Recommended pilot number: **délai entre l'arrivée du lead et sa qualification
complète**, from `Contact.createdAt` to `Qualification.completedAt`.

Also computable from the same rows, at no extra cost:

- Share of leads reaching QUALIFIED.
- Time spent in PENDING_CHECK — the cost of having no Orange API.
- Taux d'activation: deals reaching ACTIVATED over deals reaching SIGNED.
- Délai signature → activation.

The last two need real deals flowing, so they are not provable in a short pilot.

## Failure handling

| Failure | Behaviour |
| --- | --- |
| The same lead arrives twice | Match on phone, then email. Moroccan mobiles normalise to E.164 before matching |
| Address is unusable | Stored raw, `addressNormalised` null, eligibility stays UNKNOWN, task still created |
| The agent cannot determine the need | Qualification saved incomplete, `completedAt` null, routed to a human. Never a guessed need |
| Éligibilité never checked | The task ages and is surfaced. The deal cannot leave QUALIFIED |
| A document is rejected by Orange | Status REJECTED with the reason, the deal returns to DOSSIER_COMPLETE |
| The line never activates | The deal stays in SUBMITTED_TO_ORANGE and ages. This is the leak the CRM exists to show |

Phone is the primary identity key in this market, not email. Many particuliers
have no email address they use.

## Tests

Unit, no database — `requiredDocuments(customerType)`; Moroccan phone
normalisation, including `06`, `07`, `+212` and `00212` forms.

Integration — duplicate lead matched by phone; qualification saved incomplete when
the need is unknown; `DOSSIER_COMPLETE` fires only when every required document is
VALIDATED; a NOT_ELIGIBLE answer marks the contact LOST and creates no deal;
`lifecycleStatus` transitions never lose the original `leadSource`.

Not tested — the agent's conversational French. Its decisions are tested: whether a
qualification is complete, whether a deal should exist, and whether it refused to
state eligibility.

## Open questions

The pilot number is a recommendation, not an agreed criterion. It needs the
distributor's agreement before it can be refundable.

Whether the boutiques and the terrain teams use this CRM at all in the MVP, or only
the back-office. This spec assumes back-office and inbound. A field app for
porte-à-porte is a separate build with offline requirements.

Whether Orange's own tooling already holds the souscription, and what this CRM is
allowed to duplicate.
