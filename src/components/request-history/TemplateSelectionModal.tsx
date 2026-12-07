"use client";

import React, { useState, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "src/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DEFAULT_TEMPLATES, LegalTemplate } from "src/libs/models/template";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "src/components/ui/tabs";
import { FaCheckCircle, FaCopy, FaMagic, FaSpinner } from "react-icons/fa";
import { toast } from "@/components/ui/toast";
import { useParams } from "next/navigation";

interface TemplateSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (template: LegalTemplate) => void;
  reviewData: {
    reviewer: string;
    companyName: string;
    reviewText: string;
    businessName: string;
    reviewLink: string;
  };
}

const CopyField: React.FC<{
  label: string;
  value: string;
  multiline?: boolean;
}> = ({ label, value, multiline }) => {
  const [isCopied, setIsCopied] = useState(false);

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setIsCopied(true);
      toast({ title: "Copied!", description: `${label} copied to clipboard` });
      setTimeout(() => setIsCopied(false), 2000);
    } catch (error) {
      toast({
        title: "Copy Failed",
        description: "Failed to copy to clipboard.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="relative">
      <label className="block text-sm font-medium text-gray-400 mb-1">
        {label}
      </label>
      <div className="relative">
        {multiline ? (
          <textarea
            value={value}
            readOnly
            className="w-full bg-gray-800/70 border border-gray-700 rounded-md px-3 py-2 pr-10 text-gray-300 resize-none"
            rows={8}
          />
        ) : (
          <input
            type="text"
            value={value}
            readOnly
            className="w-full bg-gray-800/70 border border-gray-700 rounded-md px-3 py-2 pr-10 text-gray-300"
          />
        )}
        <button
          type="button"
          onClick={copyToClipboard}
          className="absolute right-2 top-2 p-1.5 rounded-md transition-colors bg-gray-700 hover:bg-gray-600 text-gray-300"
          title={`Copy ${label}`}
        >
          {isCopied ? (
            <FaCheckCircle className="w-4 h-4 text-green-400" />
          ) : (
            <FaCopy className="w-4 h-4" />
          )}
        </button>
      </div>
    </div>
  );
};

export const TemplateSelectionModal: React.FC<TemplateSelectionModalProps> = ({
  isOpen,
  onClose,
  onSelectTemplate,
  reviewData,
}) => {
  const [
    selectedTemplate,
    setSelectedTemplate,
  ] = useState<LegalTemplate | null>(null);
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [generatedText, setGeneratedText] = useState("");
  const params = useParams<{ region: string }>();

  const region = params.region || "de";

  const availableTemplates = useMemo(() => {
    if (region === "au") {
      return DEFAULT_TEMPLATES.filter((t) => t.id.startsWith("template-aus"));
    }
    return DEFAULT_TEMPLATES.filter((t) => !t.id.startsWith("template-aus"));
  }, [region]);

  const templateGeneratedText = useMemo(() => {
    if (!selectedTemplate || !reviewData) return "";

    const deadline = new Date();
    deadline.setDate(deadline.getDate() + 14);
    const deadlineDate = deadline.toLocaleDateString("de-DE", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });

    return selectedTemplate.content
      .replace(/\[COMPANY_NAME\]/g, reviewData.companyName)
      .replace(/\[REVIEWER_NAME\]/g, reviewData.reviewer)
      .replace(/\[DEADLINE_DATE\]/g, deadlineDate)
      .replace(/\[YOUR_NAME\]/g, "YOUR_NAME");
  }, [selectedTemplate, reviewData]);

  const handleGenerateScript = async () => {
    if (!reviewData.reviewText) {
      toast({
        title: 'Review Text Missing',
        description: 'The review text is not available to generate a script.',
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
        body: JSON.stringify({ reviewText: reviewData.reviewText }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate script');
      }

      const data = await response.json();
      setGeneratedText(data.script);
      setSelectedTemplate(null); 
      toast({
        title: 'Script Generated',
        description: 'The AI-powered removal script has been generated.',
      });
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


  const handleSelect = () => {
    if (selectedTemplate) {
      onSelectTemplate(selectedTemplate);
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[1400px] bg-gray-900 border-gray-800 text-white">
        <DialogHeader>
          <DialogTitle className="text-cyan-400">
            Select a Legal Template
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Choose a template to generate the legal text for your removal
            request. A preview will be shown below.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
          <div className="flex flex-col">
            <div className="flex justify-between items-center mb-2">
            <p className="font-medium text-gray-300">
              Available Templates for {region.toUpperCase()}
            </p>
            {region=="au" && <Button
              size="sm"
              onClick={handleGenerateScript}
              disabled={isGeneratingScript}
            >
              {isGeneratingScript ? (
                <FaSpinner className="animate-spin mr-2" />
              ) : (
                <FaMagic className="mr-2" />
              )}
              Generate with AI
            </Button>}
            </div>
            <div className="max-h-[400px] overflow-y-auto mt-2 pr-2">
              <div className="grid gap-3">
                {availableTemplates.map((template) => (
                  <div
                    key={template.id}
                    className={`p-3 border rounded-lg cursor-pointer transition-all duration-200 ${
                      selectedTemplate?.id === template.id
                        ? "border-cyan-400 bg-cyan-400/10 shadow-md"
                        : "border-gray-700 hover:border-cyan-400/50 hover:bg-gray-800"
                    }`}
                    onClick={() => {
                        setSelectedTemplate(template);
                        setGeneratedText("");
                    }}
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-semibold text-white text-sm">
                          {template.name}
                        </h4>
                        <p className="text-xs text-gray-400 mt-1">
                          {template.description}
                        </p>
                      </div>
                      {selectedTemplate?.id === template.id && (
                        <FaCheckCircle className="text-cyan-400 text-lg flex-shrink-0 ml-2" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col">
            <p className="font-medium mb-2 text-gray-300">Preview</p>
            {selectedTemplate || generatedText ? (
              <div className="space-y-4 p-4 bg-gray-800/50 border border-gray-700 rounded-lg h-full">
                <CopyField label="Reviewer Name" value={reviewData.reviewer} />
                <CopyField
                  label="Business Name"
                  value={reviewData.businessName}
                />
                <CopyField label="Review Link" value={reviewData.reviewLink} />
                <CopyField
                  label="Generated Legal Text"
                  value={generatedText || templateGeneratedText}
                  multiline
                />
              </div>
            ) : (
              <div className="flex items-center justify-center h-full p-4 bg-gray-800/50 border border-gray-700 rounded-lg">
                <p className="text-gray-500">
                  Select a template to see a preview.
                </p>
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="mt-6">
          <Button
            variant="default"
            onClick={handleSelect}
            disabled={!selectedTemplate}
          >
            Use Selected Template
          </Button>
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default TemplateSelectionModal;
