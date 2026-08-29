# CRM distributeur Orange Maroc — MVP

Date: 2026-08-29
Status: draft, awaiting approval
Branch: `feat/orange-mvp`

The customer is a Distributeur Agréé Orange Maroc. This is the MVP only. Anything
not needed to qualify a lead and carry it to an activation is out.

## What gets built

**One new model. Three columns. No migration on Company or Deal.**

```
                    CRM
                     │
        ┌────────────┼────────────┐
        │            │            │
       LEAD        CLIENT       COMPANY
        └────────────┼────────────┘
                     │
                OPPORTUNITY
                     │
            ┌────────┴────────┐
       PREQUALIFICATION    CLOSING
```

| Your object | Where it lives | Work |
| --- | --- | --- |
| LEAD, CLIENT | `Contact` + 3 columns | 3 columns |
| COMPANY | `Company` as it is + custom fields | **none** |
| OPPORTUNITY | `Deal` as it is, stages relabelled | **none** |
| PREQUALIFICATION | `Qualification` | **one model** |

## Lead and Client are one Contact

Never two tables. `Contact #123` is a lead on Monday and a client in March, with
one id and one timeline. That is your point 5, and the analytics depend on it: a
second table forks the history at exactly the moment of conversion and loses the
acquisition source.

```
Contact.lifecycleStatus:  LEAD → QUALIFIED → CUSTOMER
                                    └──────→ LOST
```

Three columns on `Contact`:

- `lifecycleStatus` — LEAD, QUALIFIED, CUSTOMER, LOST. Default LEAD.
- `customerType` — B2C, B2B.
- `leadSource` — WEBSITE, WHATSAPP, PHONE, FACEBOOK, INSTAGRAM, BOUTIQUE, TERRAIN, REFERRAL, CAMPAIGN, OTHER.

`first_name`, `last_name`, `phone`, `email`, `assigned_to`, `created_at`,
`updated_at` are already on `Contact`. `score` lives on the qualification, because
a score without the answers that produced it cannot be audited.

## Company needs no schema change

`Company` already has `name`, `industry`, `city`, `country`, `phone`, `email`, and
a `contacts` relation that holds the Directeur, the Responsable IT, the RH and the
contact administratif.

ICE, IF, RC and effectif become **custom fields** — the feature the CRM already
ships. The distributor adds or renames them without you shipping anything.

`sector` is `industry`. `address` is a custom field.

## Opportunity: relabelled, not migrated

`DealStage` has seven values. Your pipeline has seven steps. They map one to one,
so the MVP renames them in the interface and touches no schema.

| Existing stage | Shown as |
| --- | --- |
| `DEMO_BOOKED` | Nouveau besoin |
| `QUALIFIED_TO_BUY` | Qualifié |
| `UNQUALIFIED_TO_BUY` | Non éligible |
| `DECISION_MAKER_BOUGHT_IN` | Dossier complet |
| `CONTRACT_SENT` | Signé, transmis Orange |
| `CLOSED_WON` | **Activé** |
| `CLOSED_LOST` | Perdu |

`CLOSED_WON` means activée, never signée. The distributor is paid per ligne
activée, so a signed contract that never activates is not a win and must not count
as one. The dashboard keeps working unchanged because `CLOSED_WON` is still the won
stage.

The enum names stay English in the database. That is the trade: a French label map
in the UI costs an afternoon, and the migration it replaces would touch the
dashboard, the seed and every existing spec.

## Qualification — the one new model

Exactly your field list, plus what makes it auditable.

```
Qualification
├── contactId
├── dealId            nullable
├── customerType      B2C · B2B
├── need              internet · mobile · box
├── productInterest   fibre · adsl · dar box · forfait · flotte
├── address
├── city
├── urgency
├── currentProvider
├── budget
├── intent
├── notes
├── eligibility       nullable
├── score
├── scoreSource
└── completedAt       nullable
```

**`dealId` is nullable.** The agent qualifies before anyone knows whether this is an
opportunity. A qualification concluding *not a real prospect* is kept with no deal
attached: the analytics stay complete and the pipeline stays clean.

**`completedAt` is nullable.** An abandoned conversation saves what it got. A half
qualification is worth more than none, and it is the raw material for improving the
questions.

**`eligibility` is one nullable field, not a workflow.** There is no Orange API — a
human checks the portal. This one column records the answer when it arrives. It is
the single most valuable field for this business, because a commercial sent to a
non-eligible address has burned the visit.

## The prequalification agent

Your point 6, and nothing beyond it: *is this a real prospect, what do they need,
can we offer them something.*

```
Type de besoin ?   internet · mobile · box
        ↓
Adresse ?
        ↓
Ville ?
        ↓
Déjà client Orange ?
        ↓
Besoin immédiat ?
        ↓
Informations complémentaires
```

B2B asks two more things — raison sociale and ICE — then matches or creates the
`Company` and attaches the contact to it.

**Three things the agent never does.** It never states that an address is eligible,
because it cannot observe that. It never quotes a tariff, because Orange's
promotions change without notice and a wrong price from the distributor's bot is
the distributor's problem. It never promises an installation date.

When qualification completes and the prospect is real, a `Deal` is created at
`DEMO_BOOKED` and the contact moves to QUALIFIED.

## Identity

**Phone is the primary key for matching, not email.** Many particuliers have no
email they use. Moroccan numbers normalise to E.164 before comparison, so `06…`,
`07…`, `+212…` and `00212…` are one person.

## Cut from the MVP

DOCUMENTS · ACTIVATION as its own object · FOLLOW-UP automation · éligibilité
workflow · WhatsApp · terrain and porte-à-porte · boutique counter · commissions ·
flotte line-by-line management · lead scoring computed by the CRM.

Each is additive. None requires reshaping what is above.

Documents are the first thing to add back: CIN, RIB and registre de commerce are
what actually block a souscription. They are cut here only because the MVP is about
proving the qualification works.

## Tests

Unit, no database — Moroccan phone normalisation across `06`, `07`, `+212`, `00212`.

Integration — a second lead with the same phone matches the first; a qualification
with no need saves with `completedAt` null and creates no deal; a completed
qualification creates a Deal at `DEMO_BOOKED` and moves the contact to QUALIFIED;
`leadSource` survives the move to CUSTOMER.

Not tested — the agent's French. Its decisions are: is the qualification complete,
should a deal exist, and did it refuse to state eligibility.

## Open questions

The pilot number. Recommended: délai between `Contact.createdAt` and
`Qualification.completedAt`. Taux d'activation is what the gérant cares about, but
it needs months of real deals to prove.

Whether Orange's own tooling already holds the souscription, and what this CRM may
duplicate.
