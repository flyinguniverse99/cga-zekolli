"use client";

import { useState, useMemo, useEffect } from "react";
import {
  useRouter,
  useParams,
  usePathname,
  useSearchParams,
} from "next/navigation";
import {
  Settings,
  User,
  Bell,
  Palette,
  Globe,
  Sun,
  Moon,
  Laptop,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/libs/supabase/auth-context";
import { toast } from "@/components/ui/toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function SettingsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();
  const searchParams = useSearchParams();

  const { user, loading: userLoading } = useAuth();

  const [activeTab, setActiveTab] = useState("general");
  const [region, setRegion] = useState((params.region as string) || "de");
  const [theme, setTheme] = useState("system");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
    }
  }, [user]);

  const [notifications, setNotifications] = useState({
    reviewUpdates: true,
    weeklyDigest: false,
    billingAlerts: true,
  });

  const handleRegionChange = (newRegion: string) => {
    setRegion(newRegion);
    const newPath = pathname.replace(`/${params.region}/`, `/${newRegion}/`);
    router.push(`${newPath}?${searchParams.toString()}`);
  };

  const handleThemeChange = (newTheme: string) => {
    setTheme(newTheme);
    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else if (newTheme === "light") {
      document.documentElement.classList.remove("dark");
    } else {
      // Logic for system preference
    }
  };

  const handleSaveChanges = async (category: "profile" | "notifications") => {
    try {
      if (category === "profile") {
        console.log("Updating profile:", { name, email });
        // await updateUserProfile({ displayName: name, email });
      } else if (category === "notifications") {
        console.log("Updating notifications:", notifications);
      }

      toast({
        title: "Settings Saved",
        description: `Your ${category} settings have been updated.`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save settings.",
        variant: "destructive",
      });
    }
  };

  if (userLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return <div>You do not have permission to view this page.</div>;
  }

  return (
    <div className="max-w-5xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <header className="mb-10">
        <div className="flex items-center gap-4">
          <Settings className="h-10 w-10 text-cyan-400" />
          <div>
            <h1 className="text-3xl font-bold text-slate-100">Settings</h1>
            <p className="text-slate-400 mt-1">
              Fine-tune your experience and manage your account preferences.
            </p>
          </div>
        </div>
      </header>

      <Tabs defaultValue="general" className="flex flex-col md:flex-row gap-10">
        <TabsList className="flex md:flex-col md:w-1/4 bg-slate-800/30 p-2 rounded-lg border border-slate-700/50">
          <TabsTrigger value="general">
            <Globe className="w-5 h-5 mr-2" />
            General
          </TabsTrigger>
          <TabsTrigger value="profile">
            <User className="w-5 h-5 mr-2" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell className="w-5 h-5 mr-2" />
            Notifications
          </TabsTrigger>
        </TabsList>

        <div className="flex-1">
          <TabsContent value="general">
            <Card className="bg-slate-800/30 border-slate-700/50">
              <CardHeader>
                <CardTitle>General Settings</CardTitle>
                <CardDescription>
                  Configure app-wide settings like region and theme.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6 pt-4">
                <div className="flex items-start gap-4">
                  <Globe className="h-6 w-6 mt-2 text-slate-400" />
                  <div className="flex-1">
                    <Label htmlFor="region" className="text-base">
                      Region
                    </Label>
                    <p className="text-sm text-slate-500 mb-2">
                      Set your default region for data and services.
                    </p>
                    <Select value={region} onValueChange={handleRegionChange}>
                      <SelectTrigger className="w-full md:w-[280px]">
                        <SelectValue placeholder="Select a region" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="de">Germany</SelectItem>
                        {/* <SelectItem value="au">Australia</SelectItem> */}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Palette className="h-6 w-6 mt-2 text-slate-400" />
                  <div className="flex-1">
                    <Label htmlFor="theme" className="text-base">
                      Theme
                    </Label>
                    <p className="text-sm text-slate-500 mb-2">
                      Choose the application's appearance.
                    </p>
                    <Select value={theme} onValueChange={handleThemeChange}>
                      <SelectTrigger className="w-full md:w-[280px]">
                        <SelectValue placeholder="Select a theme" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="light">
                          <Sun className="h-4 w-4 mr-2 inline-block" /> Light
                        </SelectItem>
                        <SelectItem value="dark">
                          <Moon className="h-4 w-4 mr-2 inline-block" /> Dark
                        </SelectItem>
                        <SelectItem value="system">
                          <Laptop className="h-4 w-4 mr-2 inline-block" />{" "}
                          System
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="profile">
            <Card className="bg-slate-800/30 border-slate-700/50">
              <CardHeader>
                <CardTitle>Profile Settings</CardTitle>
                <CardDescription>
                  Update your personal information.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    disabled={!user}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    disabled={!user}
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button
                  onClick={() => handleSaveChanges("profile")}
                  disabled={!user}
                >
                  Update Profile
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="notifications">
            <Card className="bg-slate-800/30 border-slate-700/50">
              <CardHeader>
                <CardTitle>Notification Preferences</CardTitle>
                <CardDescription>
                  Choose how we should contact you.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 pt-4">
                <div className="flex items-start space-x-3">
                  <Checkbox
                    id="reviewUpdates"
                    checked={notifications.reviewUpdates}
                    onCheckedChange={(checked) =>
                      setNotifications((prev) => ({
                        ...prev,
                        reviewUpdates: !!checked,
                      }))
                    }
                  />
                  <div className="grid gap-1.5 leading-none">
                    <Label htmlFor="reviewUpdates">Status Updates</Label>
                    <p className="text-sm text-slate-500">
                      Get an email when a review's status changes.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Checkbox
                    id="weeklyDigest"
                    checked={notifications.weeklyDigest}
                    onCheckedChange={(checked) =>
                      setNotifications((prev) => ({
                        ...prev,
                        weeklyDigest: !!checked,
                      }))
                    }
                  />
                  <div className="grid gap-1.5 leading-none">
                    <Label htmlFor="weeklyDigest">Weekly Digest</Label>
                    <p className="text-sm text-slate-500">
                      Receive a summary of your weekly performance.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <Checkbox
                    id="billingAlerts"
                    checked={notifications.billingAlerts}
                    onCheckedChange={(checked) =>
                      setNotifications((prev) => ({
                        ...prev,
                        billingAlerts: !!checked,
                      }))
                    }
                  />
                  <div className="grid gap-1.5 leading-none">
                    <Label htmlFor="billingAlerts">Billing Alerts</Label>
                    <p className="text-sm text-slate-500">
                      Get notified about invoices and payment updates.
                    </p>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={() => handleSaveChanges("notifications")}>
                  Update Notifications
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
