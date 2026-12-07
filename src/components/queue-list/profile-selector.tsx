"use client"

import { useState } from "react"
import { Check, ChevronsUpDown, Building } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/libs/utils"
import type { GoogleProfile } from "@/hooks/use-google-profiles"

interface ProfileSelectorProps {
  profiles: GoogleProfile[]
  selectedProfile: string
  onSelectProfile: (profileId: string) => void
}

export function ProfileSelector({ profiles, selectedProfile, onSelectProfile }: ProfileSelectorProps) {
  const [open, setOpen] = useState(false)

  // Sort profiles by lastUpdated (most recent first) and take first 10 for initial display
  const sortedProfiles = [...profiles].sort(
    (a, b) => new Date(b.lastUpdated || b.addedAt).getTime() - new Date(a.lastUpdated || a.addedAt).getTime(),
  )

  const selectedProfileData = profiles.find((p) => p.id === selectedProfile)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between bg-slate-800/50 border-slate-600/50 text-slate-200 hover:bg-slate-700/50"
        >
          {selectedProfileData ? (
            <div className="flex items-center gap-2 truncate">
              {selectedProfileData.profileImage && (
                <img
                  src={selectedProfileData.profileImage || "/placeholder.svg"}
                  alt={selectedProfileData.name}
                  className="w-4 h-4 rounded-full"
                />
              )}
              <span className="truncate">{selectedProfileData.name}</span>
              {selectedProfileData.isVerified && <span className="text-emerald-400">✓</span>}
            </div>
          ) : (
            <div className="flex items-center gap-2 text-slate-500">
              <Building className="h-4 w-4" />
              <span>Choose a business profile</span>
            </div>
          )}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0 bg-slate-800 border-slate-700" align="start">
        <Command className="bg-slate-800">
          <CommandInput placeholder="Search profiles..." className="bg-slate-800 text-slate-200 border-slate-700" />
          <CommandList>
            <CommandEmpty className="text-slate-400 py-6 text-center text-sm">No profiles found.</CommandEmpty>
            <CommandGroup className="max-h-64 overflow-y-auto">
              <CommandItem
                value="none"
                onSelect={() => {
                  onSelectProfile("")
                  setOpen(false)
                }}
                className="text-slate-400 hover:bg-slate-700/50"
              >
                <Check className={cn("mr-2 h-4 w-4", selectedProfile === "" ? "opacity-100" : "opacity-0")} />
                No profile selected
              </CommandItem>
              {sortedProfiles.map((profile) => (
                <CommandItem
                  key={profile.id}
                  value={`${profile.name} ${profile.location || ""}`}
                  onSelect={() => {
                    onSelectProfile(profile.id)
                    setOpen(false)
                  }}
                  className="text-slate-200 hover:bg-slate-700/50"
                >
                  <Check className={cn("mr-2 h-4 w-4", selectedProfile === profile.id ? "opacity-100" : "opacity-0")} />
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    {profile.profileImage && (
                      <img
                        src={profile.profileImage || "/placeholder.svg"}
                        alt={profile.name}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="font-medium truncate">{profile.name}</span>
                        {profile.isVerified && <span className="text-emerald-400 text-xs">✓</span>}
                      </div>
                      {profile.location && <div className="text-xs text-slate-400 truncate">{profile.location}</div>}
                      <div className="text-xs text-slate-500">
                        {profile.reviewCount} reviews • Updated{" "}
                        {new Date(profile.lastUpdated || profile.addedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
