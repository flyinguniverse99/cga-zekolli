"use client"

import type React from "react"
import { useState, useRef, useEffect, useMemo } from "react"
import { usePathname } from "next/navigation"
import { toast } from "@/components/ui/toast"
import { fetchReviewData } from "@/libs/utils/review-fetcher"
import { submitReviewRemoval } from "@/app/api/review-removal/action"
import { FaCopy, FaCheck, FaExternalLinkAlt, FaSpinner, FaMagic } from "react-icons/fa"
import { useTemplates } from "@/hooks/use-templates"
import { type LegalTemplate, DEFAULT_TEMPLATES } from "@/libs/models/template"
import { PreviewModal } from "@/components/form/preview-modal"
import { useSupabase } from "@/libs/supabase/SupabaseProvider"

// Local constant for contact information
const CONTACTS = [
  {
    uid: "1",
    name: "Felix Hartmann",
    email: "felix.hartmann1983@gmail.com",
  },
  {
    uid: "2",
    name: "Richart Neuman",
    email: "richartneuman@gmail.com",
  },
]
interface RemovalRequestFormProps {
  initialRemovalData?: {
    reviewLink: string
    price: number
    reporter: string
    reviewer?: string
    reviewText?: string
    companyName?: string
    profileId?: string
    trackingId?: string
  } | null
}

export function RemovalRequestForm({ initialRemovalData = null }: RemovalRequestFormProps) {
  const formRef = useRef<HTMLFormElement>(null)
  const pathname = usePathname();
  const region = pathname.split('/')[1];
  const { db } = useSupabase();

  const { templates, isLoading: isLoadingTemplates } = useTemplates()

  const regionalTemplates = useMemo(() => {
    const getFilteredTemplates = (templateSource: LegalTemplate[]) => {
        if (region === 'au') {
            return templateSource.filter(t => t.id.startsWith("template-aus"));
        }
        return templateSource.filter(t => !t.id.startsWith("template-aus"));
    }
    
    const dbTemplates = getFilteredTemplates(templates);

    if (dbTemplates.length > 0) {
        return dbTemplates;
    }

    // Fallback to default templates if no region-specific templates are in the DB
    return getFilteredTemplates(DEFAULT_TEMPLATES);

  }, [templates, region]);

  const [selectedTemplate, setSelectedTemplate] = useState<LegalTemplate | null>(null)
  const [isSubmittingForm, setIsSubmittingForm] = useState(false)
  const [isFetchingReview, setIsFetchingReview] = useState(false)
  const [isGeneratingScript, setIsGeneratingScript] = useState(false)
  const [submitSuccess, setSubmitSuccess] = useState(false)
  const [reviewDataFetched, setReviewDataFetched] = useState(!!initialRemovalData?.reviewer)
  const [copiedFields, setCopiedFields] = useState<Set<string>>(new Set())
  const [generatedLegalText, setGeneratedLegalText] = useState("")
  const [lastFetchedUrl, setLastFetchedUrl] = useState("")
  const [selectedContact, setSelectedContact] = useState(CONTACTS[0])
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false)
  const [previewContent, setPreviewContent] = useState({ title: "", content: "" })
  const hasAutoFetched = useRef(false)

  const [formData, setFormData] = useState({
    reviewLink: initialRemovalData?.reviewLink || "",
    reviewer: initialRemovalData?.reviewer || "",
    reviewText: initialRemovalData?.reviewText || "",
    contactName: selectedContact.name,
    contactEmail: selectedContact.email,
    companyName: initialRemovalData?.companyName || "",
    signature: selectedContact.name,
    representedHolder: "",
    headless: false,
    price: initialRemovalData?.price || 0,
    reporter: initialRemovalData?.reporter || "",
    profileId: initialRemovalData?.profileId || "",
    trackingId: initialRemovalData?.trackingId || "",
  })

  useEffect(() => {
    if (regionalTemplates.length > 0 && !selectedTemplate) {
      setSelectedTemplate(regionalTemplates[0]);
    } else if (regionalTemplates.length === 0) {
        setSelectedTemplate(null);
    }
  }, [regionalTemplates, selectedTemplate]);

  // This effect synchronizes the form state when the initialRemovalData prop updates.
  useEffect(() => {
    if (initialRemovalData) {
      setFormData((prev) => ({
        ...prev, // Keep existing non-prop-related state (like contact info)
        reviewLink: initialRemovalData.reviewLink || "",
        reviewer: initialRemovalData.reviewer || "",
        reviewText: initialRemovalData.reviewText || "",
        companyName: initialRemovalData.companyName || "",
        profileId: initialRemovalData.profileId || "",
        price: initialRemovalData.price || 0,
        reporter: initialRemovalData.reporter || "",
        trackingId: initialRemovalData.trackingId || "",
      }))

      // If the incoming data has a reviewer, we can consider the data "fetched".
      if (initialRemovalData.reviewer) {
        setReviewDataFetched(true)
      }
    }
  }, [initialRemovalData])

  // Auto-fetch review data if not provided
  useEffect(() => {
    if (
      initialRemovalData?.reviewLink &&
      !initialRemovalData.reviewer && // Only fetch if reviewer is missing
      !isFetchingReview &&
      !hasAutoFetched.current
    ) {
      hasAutoFetched.current = true
      fetchReviewDataFromUrl(initialRemovalData.reviewLink)
    }
  }, [initialRemovalData, isFetchingReview])

  // Generate legal text when companyName or reviewer changes
  useEffect(() => {
    if (formData.companyName && formData.reviewer && selectedTemplate) {
      generateLegalTextForCopyPaste()
    } else {
        setGeneratedLegalText("");
    }
  }, [formData.companyName, formData.reviewer, selectedTemplate])

  const generateLegalTextForCopyPaste = () => {
    if (!selectedTemplate) return;
  
    const deadline = new Date()
    deadline.setDate(deadline.getDate() + 14)
    const deadlineDate = deadline.toLocaleDateString("de-DE", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  
    const replacedContent = selectedTemplate.content
      .replace(/\[COMPANY_NAME\]/g, formData.companyName)
      .replace(/\[REVIEWER_NAME\]/g, formData.reviewer)
      .replace(/\[DEADLINE_DATE\]/g, deadlineDate)
  
    setGeneratedLegalText(replacedContent);
  }

  const handleGenerateScript = async () => {
    if (!formData.reviewText) {
      toast({
        title: 'Review Text Missing',
        description: 'Please provide the review text before generating a script.',
        variant: 'destructive',
      });
      return;
    }

    setIsGeneratingScript(true);
    try {
      const response = await fetch('/api/generate-script', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reviewText: formData.reviewText, region }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate script');
      }

      const data = await response.json();
      setPreviewContent({ title: "Generated Script Preview", content: data.script });
      setIsPreviewModalOpen(true);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'An error occurred while generating the script.',
        variant: 'destructive',
      });
    } finally {
      setIsGeneratingScript(false);
    }
  };

  const onConfirmScript = () => {
    setGeneratedLegalText(previewContent.content);
    setIsPreviewModalOpen(false);
    toast({
      title: 'Script Confirmed',
      description: 'The AI-powered removal script has been applied.',
    });
  };


  const fetchReviewDataFromUrl = async (url: string) => {
    if (!url || isFetchingReview || url === lastFetchedUrl) return
    setIsFetchingReview(true)
    setLastFetchedUrl(url)

    try {
      const data = await fetchReviewData(url)
      if (data) {
        setFormData((prev) => ({
          ...prev,
          // Prioritize newly fetched data, but don't overwrite existing data from props
          reviewer: data.reviewerName || prev.reviewer,
          companyName: data.businessName || prev.companyName,
          // CRITICAL FIX: Only update review text if it's currently empty.
          // The text from the queue (via props) is more reliable than the scraper.
          reviewText: prev.reviewText || data.reviewText || "",
        }))
        setReviewDataFetched(true)
        toast({
          title: "Review Data Fetched",
          description: "Successfully fetched additional review information.",
        })
      } else {
        setLastFetchedUrl("")
        toast({
          title: "Error",
          description: "Failed to fetch review data.",
          variant: "destructive",
        })
      }
    } catch (error) {
      setLastFetchedUrl("")
      toast({
        title: "Error",
        description: "An error occurred while fetching review data.",
        variant: "destructive",
      })
    } finally {
      setIsFetchingReview(false)
    }
  }

  const copyToClipboard = async (text: string, fieldName: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedFields((prev) => new Set(prev).add(fieldName))
      setTimeout(() => {
        setCopiedFields((prev) => {
          const newSet = new Set(prev)
          newSet.delete(fieldName)
          return newSet
        })
      }, 2000)
      toast({ title: "Copied!", description: `${fieldName} copied to clipboard` })
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Failed to copy to clipboard.",
        variant: "destructive",
      })
    }
  }

  const handleContactChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const contactId = e.target.value
    const contact = CONTACTS.find((c) => c.uid === contactId) || CONTACTS[0]
    setSelectedContact(contact)
    setFormData((prev) => ({
      ...prev,
      contactName: contact.name,
      contactEmail: contact.email,
      signature: contact.name,
    }))
  }

  const handleTemplateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const templateId = e.target.value;
    // Find the template in the same list that's used to render the options
    const template = regionalTemplates.find((t) => t.id === templateId) || null;
    setSelectedTemplate(template);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmittingForm(true)
    try {
      const { data, error } = await db.auth.getSession();
      if (error) throw error;
      if (!data.session?.access_token) throw new Error("Please sign in again before submitting.");
      const result = await submitReviewRemoval(formData, region, data.session.access_token)
      if (result.success) {
        setSubmitSuccess(true)
        toast({
          title: "Request Saved",
          description: "Your review removal request has been saved.",
        })
      } else {
        toast({
          title: "Save Failed",
          description: result.message || "Failed to save request.",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({ title: "Error", description: "An unexpected error occurred.", variant: "destructive" })
    } finally {
      setIsSubmittingForm(false)
    }
  }
  const resetForm = () => {
    setSubmitSuccess(false)
    setReviewDataFetched(false)
    setGeneratedLegalText("")
    setLastFetchedUrl("")
    hasAutoFetched.current = false // Reset the auto-fetch ref
    setFormData({
      reviewLink: "",
      reviewer: "",
      reviewText: "",
      contactName: "Siegfried Schuhmann",
      contactEmail: "siegfriedschuhmann474@gmail.com",
      companyName: "",
      signature: "Siegfried Schuhmann",
      representedHolder: "",
      headless: false,
      price: 0,
      reporter: "",
      profileId: "",
      trackingId: "",
    })
  }

  const openGoogleForm = () => {
    window.open("https://reportcontent.google.com/forms/legal_other_geo?product=geo&uraw", "_blank")
  }

  const handleManualFetch = () => {
    // Reset the last fetched URL to allow manual refetch
    setLastFetchedUrl("")
    setReviewDataFetched(false)
    fetchReviewDataFromUrl(formData.reviewLink)
  }

  const CopyField: React.FC<{ label: string; value: string; fieldName: string; multiline?: boolean }> = ({
    label,
    value,
    fieldName,
    multiline = false,
  }) => {const isCopied = copiedFields.has(fieldName)

    return (
      <div className="relative">
        <label className="block text-gray-300 mb-2 font-medium">{label}</label>
        <div className="relative">
          {multiline ? (
            <textarea
              value={value}
              readOnly
              className="w-full bg-gray-700 border border-cyan-400/30 rounded-md px-3 py-2 pr-12 text-gray-300 resize-none"
              rows={6}
            />
          ) : (
            <input
              type="text"
              value={value} // Keep value for display, handle changes in parent if editable
              readOnly
              className="w-full bg-gray-700 border border-cyan-400/30 rounded-md px-3 py-2 pr-12 text-gray-300"
            />
          )}{/* Copy Button */}
          <button
            type="button"
            onClick={() => copyToClipboard(value, fieldName)}
            className={`absolute right-2 top-2 p-2 rounded-md transition-colors ${
              isCopied ? "bg-green-600 text-white" : "bg-cyan-600 hover:bg-cyan-500 text-white"
            }`}
            title={`Copy ${label}`}
          >
            {isCopied ? <FaCheck className="w-4 h-4" /> : <FaCopy className="w-4 h-4" />}
          </button>
        </div>
      </div>
    )
  }

  if (submitSuccess) {
    return (
      <div className="bg-green-500/20 border border-green-500/30 rounded-lg p-6 text-center">
        <div className="text-green-400 text-5xl mb-4">✓</div>
        <h4 className="text-xl font-bold text-green-400 mb-2">Request Saved Successfully!</h4>
        <p className="text-gray-300 mb-6">
          Your review removal request has been saved to the database. You can now manually fill Google's form using the
          provided data.
        </p>
        <div className="flex gap-4 justify-center">
          <button
            onClick={openGoogleForm}
            className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-md transition-colors flex items-center gap-2"
          >
            <FaExternalLinkAlt />
            Open Google Form
          </button>
          <button
            onClick={resetForm}
            className="bg-cyan-400/20 hover:bg-cyan-400/30 text-cyan-400 px-6 py-2 rounded-md transition-colors"
          >
            Submit Another Request
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {isPreviewModalOpen && previewContent && (
        <PreviewModal
          isOpen={isPreviewModalOpen}
          onClose={() => setIsPreviewModalOpen(false)}
          title={previewContent.title}
          content={previewContent.content}
          onConfirm={onConfirmScript}
          reviewData={formData}
        />
      )}
      {/* Loading State */}
      {isFetchingReview && (
        <div className="bg-blue-500/20 border border-blue-500/30 rounded-lg p-4 flex items-center gap-3">
          <FaSpinner className="animate-spin text-blue-400" />
          <span className="text-blue-400">Fetching review data...</span>
        </div>
      )}

      {/* Instructions */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
        <h3 className="text-xl text-cyan-400 mb-3">📋 Instructions</h3>
        <div className="space-y-2 text-gray-300">
          <p>1. Review the auto-filled data below</p>
          <p>2. Use the copy buttons (📋) to copy each field</p>
          <p>3. Open Google's form and paste the data</p>
          <p>4. Submit the request to save it to your database</p>
        </div>
        <button
          onClick={openGoogleForm}
          className="mt-4 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-md transition-colors flex items-center gap-2"
        >
          <FaExternalLinkAlt />
          Open Google Form
        </button>
      </div>

      <form ref={formRef} method="POST" onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Review Information */}
          <div className="space-y-6">
            <h3 className="text-xl text-cyan-400 mb-4">📝 Review Information</h3>

            <div>
              <CopyField label="Review URL" value={formData.reviewLink} fieldName="Review URL" />
            </div>

            <CopyField label="Reviewer Name" value={formData.reviewer} fieldName="Reviewer Name" />

            <CopyField label="Company Name" value={formData.companyName} fieldName="Company Name" />

            {/* Review Text Field (Editable with Copy) */}
            <div className="relative">
              <label htmlFor="review-text" className="block text-gray-300 mb-2 font-medium">
                Review Text
              </label>
              <textarea
                value={formData.reviewText}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, reviewText: e.target.value }))
                }
                id="review-text"
                name="review-text"
                className="w-full bg-gray-700 border border-cyan-400/30 rounded-md px-3 py-2 pr-12 text-gray-300 resize-none" // pr-12 for copy button space
                rows={6}
              />
              {/* Copy Button */}
              <button
                type="button"
                onClick={() => copyToClipboard(formData.reviewText, "Review Text")}
                className={`absolute right-2 top-2 p-2 rounded-md transition-colors ${
                  copiedFields.has("Review Text") ? "bg-green-600 text-white" : "bg-cyan-600 hover:bg-cyan-500 text-white"
                }`}
                title="Copy Review Text"
              >
                {copiedFields.has("Review Text") ? (
                  <FaCheck className="w-4 h-4" />
                ) : (
                  <FaCopy className="w-4 h-4" />
                )}
              </button>
            </div>


            <div className="grid grid-cols-2 gap-4">
              <CopyField label="Price" value={`€${formData.price}`} fieldName="Price" />
              <CopyField label="Reporter" value={formData.reporter} fieldName="Reporter" />
            </div>
            <div>
              <label htmlFor="trackingId" className="block text-gray-300 mb-2 font-medium">Tracking ID</label>
              <input
                type="text"
                id="trackingId"
                value={formData.trackingId}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, trackingId: e.target.value }))
                }
                className="w-full bg-gray-700 border border-cyan-400/30 rounded-md px-3 py-2 text-gray-300"
              />
            </div>
          </div>

          {/* Contact Information */}
          <div className="space-y-6">
            <h3 className="text-xl text-cyan-400 mb-4">👤 Contact Information</h3>

            <div className="space-y-2 bg-gray-800/30 p-4 rounded-lg border border-gray-600">
              <label htmlFor="contact" className="block text-gray-300 font-medium">
                Select Contact
              </label>
              <select
                id="contact"
                value={selectedContact.uid}
                onChange={handleContactChange}
                className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-gray-300"
              >
                {CONTACTS.map((contact) => (
                  <option key={contact.uid} value={contact.uid}>
                    {contact.name} ({contact.email})
                  </option>
                ))}
              </select>
            </div>

            <CopyField label="Your Name" value={formData.contactName} fieldName="Contact Name" />

            <CopyField label="Your Email" value={formData.contactEmail} fieldName="Contact Email" />

            <CopyField label="Your Signature" value={formData.signature} fieldName="Signature" />
          </div>
        </div>

        {/* Generated Legal Text */}
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl text-cyan-400">⚖️ Generated Legal Text</h3>
            {region === 'au' && (
              <button
                  type="button"
                  onClick={handleGenerateScript}
                  disabled={isGeneratingScript}
                  className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-md transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                  {isGeneratingScript ? (
                  <FaSpinner className="animate-spin" />
                  ) : (
                  <FaMagic />
                  )}
                  Generate with AI
              </button>
            )}
            </div>
            <div className="space-y-2 bg-gray-800/30 p-4 rounded-lg border border-gray-600">
              <label htmlFor="template" className="block text-gray-300 font-medium">
                Select Template
              </label>
              <select
                id="template"
                value={selectedTemplate?.id || ''}
                onChange={handleTemplateChange}
                disabled={isLoadingTemplates}
                className="w-full bg-gray-700 border border-gray-600 rounded-md px-3 py-2 text-gray-300"
              >
                {isLoadingTemplates ? (
                  <option>Loading templates...</option>
                ) : (
                  regionalTemplates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))
                )}
              </select>
            </div>
            {generatedLegalText && (
              <div className="mt-4">
                <CopyField
                  label="Legal Complaint Text"
                  value={generatedLegalText}
                  fieldName="Legal Text"
                  multiline={true}
                />
              </div>
            )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-between items-center bg-gray-800/30 p-6 rounded-lg border border-gray-600">
          <div className="flex items-center space-x-4">
            <input
              type="checkbox"
              id="headless"
              name="headless"
              checked={formData.headless}
              onChange={(e) => setFormData((prev) => ({ ...prev, headless: e.target.checked }))}
              className="accent-cyan-400"
            />
            <label htmlFor="headless" className="text-sm font-medium text-gray-300">
              Save for future automation
            </label>
          </div>

          <div className="flex gap-4">
            <button
              type="button"
              onClick={openGoogleForm}
              className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-md transition-colors flex items-center gap-2"
            >
              <FaExternalLinkAlt />
              Open Google Form
            </button>

            <button
              type="submit"
              disabled={isSubmittingForm || !reviewDataFetched}
              className="bg-cyan-400/20 hover:bg-cyan-400/30 text-cyan-400 px-6 py-3 rounded-md transition-colors disabled:opacity-50"
            >
              {isSubmittingForm ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-cyan-400 mr-3"></div>
                  Saving...
                </div>
              ) : (
                "Save Request"
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
