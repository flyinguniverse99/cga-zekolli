export interface LegalTemplate {
  id: string;
  name: string;
  content: string;
  description?: string;
  country?: string;
  isDefault?: boolean;
}

export const DEFAULT_TEMPLATES: LegalTemplate[] = [
  // German Templates
  {
    id: "template-de-1",
    name: "Standard Template",
    description: "Default legal template for review removal requests",
    content: `Sehr geehrte Damen und Herren,

im Auftrag von "[COMPANY_NAME]" fordere ich die Löschung einer Bewertung von "[REVIEWER_NAME]". Gründe:
Keine Geschäftsbeziehung: "[REVIEWER_NAME]" hatte keinen Kontakt mit "[COMPANY_NAME]", ist unbekannt und war nie Kunde.
Schaden: Die Bewertung schadet dem Ruf von "[COMPANY_NAME]".
Gemäß BGH-Urteilen (01.03.2016, VI ZR 34/15; 25.10.2011, VI ZR 93/10) bitte ich:
Beschwerde an Verfasser weiterleiten.
Verfasser bis [DEADLINE_DATE] um Nachweise (z. B. Rechnungen) bitten.
Bewertung bei fehlender Antwort/Nachweisen entfernen.
Bestätigung der Weiterleitung bis [DEADLINE_DATE] erbeten. Danke für Ihre Kooperation.`,
    country: "DE",
    isDefault: true,
  },
  {
    id: "template-de-2",
    name: "Legal Representation",
    description: "Template emphasizing legal representation",
    content: `Sehr geehrte Damen und Herren,

ich vertrete die o.g. Firma anwaltlich. Die Vollmacht wird anwaltlich versichert.

Meiner Mandantschaft ist die Meinung seiner Kunden sehr wichtig. Echte Bewertungen und konstruktive Kritik nimmt mein Mandant zum Anlass sein Unternehmen zu verbessern.

die vorliegende Bewertung ist aus folgenden Gründen zu löschen:

Die Bewertung erweckt den Eindruck, dass der Rezensent "[REVIEWER_NAME]" Erfahrungen mit dem Unternehmen "[COMPANY_NAME]" gemacht hat, was nicht der Fall ist. Der Rezensent "[REVIEWER_NAME]" war niemals Kunde des Unternehmens und ist gänzlich unbekannt.

Es steht zwar jedem Nutzer frei, ein Unternehmen zu bewerten, jedoch nur dann, wenn der Bewertung eine tatsächliche Geschäftsbeziehung zugrunde liegt. In diesem Fall hat zu keinem Zeitpunkt eine Geschäftsbeziehung mit dem Rezensenten "[REVIEWER_NAME]" bestanden. Daher ist die Bewertung als unzulässig anzusehen und verursacht erheblichen Schaden für das Unternehmen.

Sie werden hiermit aufgefordert, Ihren vom Bundesgerichtshof (vgl. BGH, Urt. 01.03.2016, VI ZR 34/15) auferlegten Pflichten nachzukommen und im Detail:

1) Eine Weiterleitung dieser Beanstandung an den Verfasser zu initiieren

UND

2) Den Verfasser umgehend dazu aufzufordern, zu dieser Beanstandung Stellung zu nehmen. Dabei ist eine präzise Beschreibung des Kundenkontakts erforderlich und es sind relevante Unterlagen wie beispielsweise Rechnungen zu übermitteln.

UND

3) Die Rezension zu entfernen, wenn keine Antwort vom Verfasser erfolgt oder wenn keine entsprechenden Nachweise übermittelt werden. (vgl. BGH, Urt. 25.10.2011, VI ZR 93/10 und Urt. 01.03.2016, VI ZR 34/15)

Wir sehen einer Weiterleitung dieser Beschwerde an den Verfasser bis zum [DEADLINE_DATE] entgegen.`,
    country: "DE",
  },
  {
    id: "template-de-3",
    name: "One-Star Review",
    description: "Template for one-star reviews without justification",
    content: `Sehr geehrte Damen und Herren,

ich hoffe, diese E-Mail erreicht Sie wohlauf. Im Auftrag meines Mandanten "[COMPANY_NAME]" wende ich mich an Sie bezüglich der Löschung der Rezension.

die vorliegende Bewertung ist aus folgenden Gründen zu löschen:

Der Rezensent "[REVIEWER_NAME]" hat keine Erfahrungen mit dem Unternehmen "[COMPANY_NAME]" gemacht. Der Rezensent "[REVIEWER_NAME]" war niemals Kunde des Unternehmens und ist gänzlich unbekannt.

**Es handelt sich um eine 1-Stern-Bewertung ohne Begründung.**

Es hat zu keinem Zeitpunkt eine Geschäftsbeziehung mit dem Rezensenten "[REVIEWER_NAME]" bestanden. Daher ist die Bewertung als unzulässig anzusehen und verursacht erheblichen Schaden für das Unternehmen.

Sie werden hiermit aufgefordert, Ihren vom Bundesgerichtshof (vgl. BGH, Urt. 01.03.2016, VI ZR 34/15) auferlegten Pflichten nachzukommen und im Detail:

1) Eine Weiterleitung dieser Beanstandung an den Verfasser zu initiieren

UND

2) Den Verfasser umgehend dazu aufzufordern, zu dieser Beanstandung Stellung zu nehmen. Dabei ist eine präzise Beschreibung des Kundenkontakts erforderlich und es sind relevante Unterlagen wie beispielsweise Rechnungen zu übermitteln.

UND

3) Die Rezension zu entfernen, wenn keine Antwort vom Verfasser erfolgt oder wenn keine entsprechenden Nachweise übermittelt werden. (vgl. BGH, Urt. 25.10.2011, VI ZR 93/10 und Urt. 01.03.2016, VI ZR 34/15)

Wir sehen einer Weiterleitung dieser Beschwerde an den Verfasser bis zum [DEADLINE_DATE] entgegen.

Vielen Dank im Voraus für Ihre Aufmerksamkeit und Kooperation. Ich freue mich auf Ihre Rückmeldung.`,
    country: "DE",
  },
  {
    id: "template-de-4",
    name: "Direct Legal Approach",
    description: "Concise legal approach for review removal",
    content: `Sehr geehrte Damen und Herren,

ich vertrete die o.g. Firma anwaltlich. Die Vollmacht wird anwaltlich versichert.

die vorliegende Bewertung ist aus folgenden Gründen zu löschen:

Die Bewertung erweckt den Eindruck, dass der Rezensent "[REVIEWER_NAME]" Erfahrungen mit dem Unternehmen "[COMPANY_NAME]" gemacht hat, was nicht der Fall ist. Der Rezensent "[REVIEWER_NAME]" war niemals Kunde des Unternehmens und ist gänzlich unbekannt.

Es steht zwar jedem Nutzer frei, ein Unternehmen zu bewerten, jedoch nur dann, wenn der Bewertung eine tatsächliche Geschäftsbeziehung zugrunde liegt. In diesem Fall hat zu keinem Zeitpunkt eine Geschäftsbeziehung mit dem Rezensenten "[REVIEWER_NAME]" bestanden. Daher ist die Bewertung als unzulässig anzusehen und verursacht erheblichen Schaden für das Unternehmen.

Sie werden hiermit aufgefordert, Ihren vom Bundesgerichtshof (vgl. BGH, Urt. 01.03.2016, VI ZR 34/15) auferlegten Pflichten nachzukommen und im Detail:

1) Eine Weiterleitung dieser Beanstandung an den Verfasser zu initiieren

UND

2) Den Verfasser umgehend dazu aufzufordern, zu dieser Beanstandung Stellung zu nehmen. Dabei ist eine präzise Beschreibung des Kundenkontakts erforderlich und es sind relevante Unterlagen wie beispielsweise Rechnungen zu übermitteln.

UND

3) Die Rezension zu entfernen, wenn keine Antwort vom Verfasser erfolgt oder wenn keine entsprechenden Nachweise übermittelt werden. (vgl. BGH, Urt. 25.10.2011, VI ZR 93/10 und Urt. 01.03.2016, VI ZR 34/15)

Wir sehen einer Weiterleitung dieser Beschwerde an den Verfasser bis zum [DEADLINE_DATE] entgegen.`,
    country: "DE",
  },
  {
    id: "template-de-5",
    name: "Standard Follow-Up",
    description: "A standard follow-up template for review removal requests.",
    content: `Sehr geehrte Damen und Herren,

ich beziehe mich auf meine vorherige Anfrage bezüglich der Entfernung einer Bewertung.

Könnten Sie mir bitte ein Update zum Status meiner Anfrage geben? Die Bewertung verstößt weiterhin gegen die Richtlinien und schädigt unser Geschäft.

Vielen Dank für Ihre Hilfe.`,
    country: "DE",
  },
  {
    id: "template-de-6",
    name: "Polite Initial Request",
    description: "A polite initial request for review removal.",
    content: `Sehr geehrte Damen und Herren,

ich schreibe Ihnen, um die Entfernung einer Bewertung zu beantragen, die gegen Ihre Richtlinien verstößt.

Die Bewertung von "[REVIEWER_NAME]" ist eine Spam-Bewertung und steht in keinem Zusammenhang mit einer tatsächlichen Kundenerfahrung.

Wir wären Ihnen dankbar, wenn Sie diese Angelegenheit untersuchen und die Bewertung entfernen könnten.

Vielen Dank für Ihre Zeit und Unterstützung.`,
    country: "DE",
  },
  {
    id: "template-de-7",
    name: "Detailed Legal Explanation",
    description: "A detailed legal explanation for review removal, citing specific violations.",
    content: `Sehr geehrte Damen und Herren,

hiermit beantrage ich die Entfernung der Bewertung von "[REVIEWER_NAME]", veröffentlicht am [DATE], aufgrund von Verstößen gegen Ihre Richtlinien und geltendes Recht.

Die Bewertung enthält falsche Tatsachenbehauptungen, die unser Geschäft erheblich schädigen. Der Verfasser war nie Kunde bei uns, und die Darstellung ist irreführend.

Wir fordern Sie auf, die Bewertung unverzüglich zu entfernen, da sie irreführend ist und einen Verstoß gegen das Gesetz gegen den unlauteren Wettbewerb (UWG) darstellt.

Vielen Dank im Voraus für Ihre Aufmerksamkeit und Kooperation. Ich freue mich auf Ihre Rückmeldung.`,
    country: "DE",
  },
  // Australian Templates
  {
    id: "template-aus-1",
    name: "Initial Takedown Request (ACL - Misleading Conduct)",
    description: "A formal but non-litigious initial approach citing Australian Consumer Law.",
    content: `Subject: Formal Takedown Request for Misleading and Deceptive Review

Dear Google Legal Support,

I am writing to request the immediate removal of a review posted by "[REVIEWER_NAME]" on our Google Business Profile for "[COMPANY_NAME]".

The review is misleading and deceptive under Section 18 of the Australian Consumer Law (ACL). It falsely claims that "[REVIEWER_NAME]" had an experience with our business, such as [SPECIFIC CLAIM FROM REVIEW, e.g., "purchasing a product"], when no such interaction occurred. We have no record of "[REVIEWER_NAME]" as a customer, and we can provide transaction logs or customer records upon request to substantiate this.

This review also violates Google’s policies against fake engagement, as it misrepresents a customer experience that never took place. It is causing significant reputational harm to our business.

We kindly request that you investigate and remove this review promptly to ensure compliance with Australian law and your platform’s policies.

Thank you for your attention to this matter.`,
    country: "AU",
  },
  {
    id: "template-aus-2",
    name: "Defamation Concerns Notice (for Small Business)",
    description: "A formal pre-litigation step for small businesses (fewer than 10 employees).",
    content: `Subject: Concerns Notice - Defamatory Google Review

Dear Google Legal Support,

I am writing on behalf of "[COMPANY_NAME]", a small business with fewer than 10 employees, to issue a concerns notice regarding a defamatory review posted by "[REVIEWER_NAME]" on our Google Business Profile.

The review contains the following false and defamatory statements:
[LIST SPECIFIC DEFAMATORY STATEMENTS FROM THE REVIEW]

These statements are untrue—we have no record of any interaction with "[REVIEWER_NAME]"—and have caused, or are likely to cause, serious harm to our reputation and financial standing. For example, [EVIDENCE OF HARM, e.g., "we have lost $X in sales since the review was posted"].

Under Australian defamation law, such content is actionable, and we are entitled to seek remedies. We request the immediate removal of this review to prevent further damage and ask for your confirmation of removal within 14 days, as a pre-litigation step.

Thank you for your prompt attention to this matter.`,
    country: "AU",
  },
  {
    id: "template-aus-3",
    name: "Request for Removal Under Google Content Policies",
    description: "Template for requesting removal based on Google's own content policies.",
    content: `Subject: Request for Review Removal Under Google Content Policies

Dear Google Legal Support,

I am requesting the removal of a review posted by "[REVIEWER_NAME]" on the Google Business Profile for "[COMPANY_NAME]".

This review violates Google’s content policies, specifically [POLICY VIOLATION, e.g., "fake content"], because [REASON, e.g., "the reviewer has no record of interaction with our business, as confirmed by our customer database"]. This false review is harming our business reputation.

We kindly request that you investigate and remove this review in accordance with your platform’s guidelines.

Thank you for your assistance.`,
    country: "AU",
  },
  {
    id: "template-aus-4",
    name: "Escalation: Urgent Review Removal Request",
    description: "Template for escalating the removal request if initial attempts fail.",
    content: `Subject: Escalation: Urgent Review Removal Request

Dear Google Business Support,

I am following up on my previous request (dated [INITIAL_REQUEST_DATE]) for the removal of a review by "[REVIEWER_NAME]" on "[COMPANY_NAME]’s" Google Business Profile, which has not been addressed.

This review violates [LEGAL BASIS, e.g., "Section 18 of the Australian Consumer Law"] and Google’s policies by [REASON, e.g., "falsely claiming a customer experience that never occurred"]. We have attached evidence, including [EVIDENCE, e.g., "customer records"], to support our claim.

We urgently request the removal of this review within 7 days to prevent further harm to our business. Failure to act may necessitate further legal steps.

Thank you for your immediate attention.`,
    country: "AU",
  },
  {
    id: "template-aus-5",
    name: "Request for Removal of Suspected Coordinated or Anonymous Review",
    description: "Template for reviews that are part of a coordinated campaign or anonymous.",
    content: `Subject: Request for Removal of Suspected Coordinated or Anonymous Review

Dear Google Legal Support,

I am requesting the removal of a review posted by "[REVIEWER_NAME]" on "[COMPANY_NAME]’s" Google Business Profile, which appears to be [PART OF A COORDINATED ATTACK/ANONYMOUS].

[IF COORDINATED: "This review is one of multiple similar reviews posted within [TIMEFRAME], suggesting a coordinated effort to harm our business."] [IF ANONYMOUS: "The reviewer’s identity cannot be verified, and we have no record of any interaction with them."] This violates Section 18 of the Australian Consumer Law (ACL) as misleading conduct and Google’s policies against fake engagement.

We request an investigation and immediate removal of this review.`,
    country: "AU",
  },
];
