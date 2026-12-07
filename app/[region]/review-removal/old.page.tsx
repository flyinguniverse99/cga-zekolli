// "use client";

// import { useState, useCallback, useEffect } from "react";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardFooter,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
// import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
// import { RequestHistory } from "@/components/dom/review-removal/request-history/RequestHistory";
// import { ReviewStatistics } from "@/components/dom/review-removal/ReviewStatistics";
// import { RemovalRequestForm } from "@/components/dom/review-removal/RemovalRequestForm";
// import { QueueList } from "@/src/components/queue-list/QueueList";
// import { GoogleProfiles } from "@/components/dom/google-profiles/google-profiles";

// export default function Page() {
//   const [activeTab, setActiveTab] = useState("queue");
//   const [selectedRemovalData, setSelectedRemovalData] = useState<{
//     reviewLink: string;
//     price: number;
//     reporter: string;
//   } | null>(null);

//   // Handle comment selection from import tab
//   const handleSelectComment = useCallback((comment) => {
//     sessionStorage.setItem("selectedComment", JSON.stringify(comment));
//     setActiveTab("form");
//   }, []);

//   // Switch to form tab
//   const handleSwitchToFormTab = useCallback(() => {
//     setActiveTab("form");
//   }, []);

//   // Switch to history tab
//   const handleSwitchToHistory = useCallback(() => {
//     setActiveTab("history");
//   }, []);

//   // Handle initiating a removal request from the queue
//   const handleInitiateRemoval = useCallback(
//     (reviewLink: string, price: number, reporter: string) => {
//       console.log(
//         `Initiating removal for review link: ${reviewLink}, price: ${price}, reporter: ${reporter}`
//       );
//       setSelectedRemovalData({ reviewLink, price, reporter });
//       setActiveTab("form");
//     },
//     []
//   );

//   // Clear selected removal data when switching away from form tab
//   useEffect(() => {
//     if (activeTab !== "form") {
//       setSelectedRemovalData(null);
//     }
//   }, [activeTab]);

//   return (
//     <div className="min-h-screen bg-gray-950 py-12">
//       <div className="container mx-auto px-4">
//         <div className="text-center mb-12">
//           <h1 className="text-4xl md:text-5xl font-bold text-cyan-400 mb-4">
//             Review Removal Automation
//           </h1>
//           <p className="text-gray-300 max-w-3xl mx-auto">
//             Streamline the process of removing illegitimate Google reviews that
//             violate guidelines. Our automation tool handles the entire workflow
//             from submission to follow-up.
//           </p>
//         </div>

//         <Tabs
//           value={activeTab}
//           onValueChange={setActiveTab}
//           className="max-w-8xl mx-auto"
//         >
//           <TabsList className="grid w-full grid-cols-7 mb-8 gap-2 p-1 bg-gray-800 rounded-lg">
//             <TabsTrigger value="queue">Review Queue</TabsTrigger>
//             <TabsTrigger value="form">Removal Request</TabsTrigger>
//             <TabsTrigger value="history">Request History</TabsTrigger>
//             <TabsTrigger value="stats">Statistics</TabsTrigger>
//             <TabsTrigger value="profiles">Google Profiles</TabsTrigger>
//             <TabsTrigger value="settings">Settings</TabsTrigger>
//           </TabsList>

//           <TabsContent value="form">
//             <Card className="bg-gray-800 border border-gray-700">
//               <CardHeader>
//                 <CardTitle className="text-2xl text-cyan-400">
//                   Review Removal Form
//                 </CardTitle>
//                 <CardDescription className="text-gray-300">
//                   Enter the details of the review you want to report and remove.
//                 </CardDescription>
//               </CardHeader>
//               <CardContent>
//                 <RemovalRequestForm initialRemovalData={selectedRemovalData} />
//               </CardContent>
//             </Card>
//           </TabsContent>

//           <TabsContent value="queue">
//             <QueueList
//               onInitiateRemoval={handleInitiateRemoval}
//               onSwitchToHistory={handleSwitchToHistory}
//             />
//           </TabsContent>

//           <TabsContent value="history">
//             <Card className="bg-gray-800 border border-gray-700">
//               <CardHeader>
//                 <CardTitle className="text-2xl text-cyan-400">
//                   Request History
//                 </CardTitle>
//                 <CardDescription className="text-gray-300">
//                   Track and manage your previous review removal requests.
//                 </CardDescription>
//               </CardHeader>
//               <CardContent>
//                 <RequestHistory />
//               </CardContent>
//             </Card>
//           </TabsContent>

//           <TabsContent value="stats">
//             <Card className="bg-gray-800 border border-gray-700">
//               <CardHeader>
//                 <CardTitle className="text-2xl text-cyan-400">
//                   Statistics
//                 </CardTitle>
//                 <CardDescription className="text-gray-300">
//                   Analytics and performance metrics for your review removal
//                   campaigns.
//                 </CardDescription>
//               </CardHeader>
//               <CardContent>
//                 <ReviewStatistics />
//               </CardContent>
//             </Card>
//           </TabsContent>

//           <TabsContent value="profiles">
//             <GoogleProfiles />
//           </TabsContent>

//           <TabsContent value="settings">
//             <Card className="bg-gray-800 border border-gray-700">
//               <CardHeader>
//                 <CardTitle className="text-2xl text-cyan-400">
//                   Settings
//                 </CardTitle>
//                 <CardDescription className="text-gray-300">
//                   Configure your review removal automation preferences.
//                 </CardDescription>
//               </CardHeader>
//               <CardContent>
//                 <div className="space-y-6">
//                   <div>
//                     <h3 className="text-xl text-cyan-400 mb-4">
//                       API Configuration
//                     </h3>
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                       <div className="space-y-2">
//                         <label className="text-sm font-medium text-gray-300">
//                           API Key
//                         </label>
//                         <input
//                           type="password"
//                           value="•••••••••••••••••••••••••"
//                           readOnly
//                           className="w-full bg-gray-900 border border-gray-600 rounded-md px-3 py-2 text-gray-300 text-sm focus:outline-none focus:border-cyan-400"
//                         />
//                       </div>
//                       <div className="space-y-2">
//                         <label className="text-sm font-medium text-gray-300">
//                           API Endpoint
//                         </label>
//                         <input
//                           value="https://api.deepseek.com/v1/chat/completions"
//                           readOnly
//                           className="w-full bg-gray-900 border border-gray-600 rounded-md px-3 py-2 text-gray-300 text-sm focus:outline-none focus:border-cyan-400"
//                         />
//                       </div>
//                     </div>
//                   </div>

//                   <div>
//                     <h3 className="text-xl text-cyan-400 mb-4 mt-6">
//                       Notification Settings
//                     </h3>
//                     <div className="space-y-4">
//                       <div className="flex items-center space-x-4">
//                         <input
//                           type="checkbox"
//                           id="emailNotifications"
//                           className="accent-cyan-400"
//                         />
//                         <label
//                           htmlFor="emailNotifications"
//                           className="text-sm font-medium text-gray-300"
//                         >
//                           Email notifications
//                         </label>
//                       </div>
//                       <div className="flex items-center space-x-4">
//                         <input
//                           type="checkbox"
//                           id="slackNotifications"
//                           className="accent-cyan-400"
//                         />
//                         <label
//                           htmlFor="slackNotifications"
//                           className="text-sm font-medium text-gray-300"
//                         >
//                           Slack notifications
//                         </label>
//                       </div>
//                     </div>
//                   </div>

//                   <div>
//                     <h3 className="text-xl text-cyan-400 mb-4 mt-6">
//                       Automation Settings
//                     </h3>
//                     <div className="space-y-4">
//                       <div className="flex items-center space-x-4">
//                         <input
//                           type="checkbox"
//                           id="autoFollowUp"
//                           className="accent-cyan-400"
//                         />
//                         <div>
//                           <label
//                             htmlFor="autoFollowUp"
//                             className="text-sm font-medium text-gray-300"
//                           >
//                             Automatic follow-up
//                           </label>
//                           <p className="text-xs text-gray-400 mt-1">
//                             Send automated follow-up messages if no response is
//                             received
//                           </p>
//                         </div>
//                       </div>
//                       <div className="flex items-center space-x-4">
//                         <input
//                           type="checkbox"
//                           id="retryFailed"
//                           className="accent-cyan-400"
//                         />
//                         <div>
//                           <label
//                             htmlFor="retryFailed"
//                             className="text-sm font-medium text-gray-300"
//                           >
//                             Auto-retry failed requests
//                           </label>
//                           <p className="text-xs text-gray-400 mt-1">
//                             Automatically retry failed removal requests up to 3
//                             times
//                           </p>
//                         </div>
//                       </div>
//                     </div>
//                   </div>
//                 </div>
//               </CardContent>
//               <CardFooter className="flex justify-end">
//                 <button className="bg-cyan-400/20 hover:bg-cyan-400/30 text-cyan-400 px-6 py-2 rounded-md transition-colors">
//                   Save Settings
//                 </button>
//               </CardFooter>
//             </Card>
//           </TabsContent>
//         </Tabs>
//       </div>
//     </div>
//   );
// }
