import { z } from "zod"

// Schema for validating the review removal form data
export const ReviewSchema = z.object({
  reviewLink: z.string().url("Please enter a valid Google review URL."),
  reviewer: z.string().min(1, "Reviewer name cannot be empty."),
  reviewText: z.string().min(1, "Review text cannot be empty."),
  contactName: z.string().min(1, "Contact name cannot be empty."),
  contactEmail: z.string().email("Please enter a valid contact email."),
  companyName: z.string().min(1, "Company name cannot be empty."),
  signature: z.string().min(1, "Signature cannot be empty."),
  representedHolder: z.string().optional(),
  headless: z.boolean().optional(),
  price: z.number().optional(),
  reporter: z.string().optional(),
  profileId: z.string().optional(),
  hasOwnerResponse: z.boolean().optional(),
  trackingId: z.string().optional(),
})

// Type inferred from the schema
export type ReviewData = z.infer<typeof ReviewSchema>

/**
 * Generates a standardized legal text for the review removal request.
 * @param data - The validated review data.
 * @returns A formatted legal string.
 */
export async function generateLegalText(data: ReviewData): Promise<string> {
  const deadline = new Date()
  deadline.setDate(deadline.getDate() + 14) // Set deadline to 14 days from now
  const deadlineDate = deadline.toLocaleDateString("de-DE", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  // German legal template
  const legalTemplate = `Sehr geehrte Damen und Herren,

ich hoffe, diese E-Mail erreicht Sie wohlauf. Im Auftrag meines Mandanten "${data.companyName}" wende ich mich an Sie bezüglich der Löschung der Rezension.

die vorliegende Bewertung ist aus folgenden Gründen zu löschen:

Der Rezensent "${data.reviewer}" hat keine Erfahrungen mit dem Unternehmen "${data.companyName}" gemacht. Der Rezensent "${data.reviewer}" war niemals Kunde des Unternehmens und ist gänzlich unbekannt.

Es hat zu keinem Zeitpunkt eine Geschäftsbeziehung mit dem Rezensenten "${data.reviewer}" bestanden. Daher ist die Bewertung als unzulässig anzusehen und verursacht erheblichen Schaden für das Unternehmen.

Sie werden hiermit aufgefordert, Ihren vom Bundesgerichtshof (vgl. BGH, Urt. 01.03.2016, VI ZR 34/15) auferlegten Pflichten nachzukommen und im Detail:

1) Eine Weiterleitung dieser Beanstandung an den Verfasser zu initiieren

UND

2) Den Verfasser umgehend dazu aufzufordern, zu dieser Beanstandung Stellung zu nehmen. Dabei ist eine präzise Beschreibung des Kundenkontakts erforderlich und es sind relevante Unterlagen wie beispielsweise Rechnungen zu übermitteln.

UND

3) Die Rezension zu entfernen, wenn keine Antwort vom Verfasser erfolgt oder wenn keine entsprechenden Nachweise übermittelt werden. (vgl. BGH, Urt. 25.10.2011, VI ZR 93/10 und Urt. 01.03.2016, VI ZR 34/15)

Wir sehen einer Weiterleitung dieser Beschwerde an den Verfasser bis zum ${deadlineDate} entgegen.

Vielen Dank im Voraus für Ihre Aufmerksamkeit und Kooperation. Ich freue mich auf Ihre Rückmeldung.`

  return legalTemplate
}
