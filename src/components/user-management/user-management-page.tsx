"use client";

import { useEffect, useState, useMemo } from "react";
import { useAuth } from "@/libs/supabase/auth-context";
import { useSupabase } from "@/libs/supabase/SupabaseProvider";
import { UserProfile, UserRole } from "@/types/user";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent, DropdownMenuPortal } from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Shield, Edit3, MoreHorizontal, UserX, Loader2, Ban } from "lucide-react";
import UserForm from "./user-form";

export default function UserManagementPage() {
  const { user: loggedInUser, loading: authLoading } = useAuth();
  const { db, region } = useSupabase();
  const router = useRouter();

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "all">("all");
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!loggedInUser || loggedInUser.role !== 'admin') {
      router.push('/');
    }
  }, [loggedInUser, authLoading, router]);

  useEffect(() => {
    if (!db || loggedInUser?.role !== 'admin') {
      setUsers([]);
      setDataLoading(false);
      return;
    };

    let active = true;
    const fetchUsers = async () => {
      let usersQuery = db.from("users").select("*").order("name");
      if (roleFilter !== "all") {
        usersQuery = usersQuery.eq("role", roleFilter);
      }
      const { data, error } = await usersQuery;
      if (error) {
        console.error("Error fetching users:", error);
        if (active) setDataLoading(false);
        return;
      }
      if (active) {
        setUsers((data ?? []) as UserProfile[]);
        setDataLoading(false);
      }
    };

    void fetchUsers();
    const channel = db
      .channel(`users-${region}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "users" },
        () => void fetchUsers(),
      )
      .subscribe((status) => {
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          console.error(`Supabase user subscription failed: ${status}`);
        }
      });

    return () => {
      active = false;
      void db.removeChannel(channel);
    };
  }, [db, roleFilter, loggedInUser, region]);

  const filteredUsers = useMemo(() => 
    users.filter(u =>
        (u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase()))
    ), [users, searchTerm]);

  const handleEdit = (userToEdit: UserProfile) => {
    setEditingUser(userToEdit);
    setShowForm(true);
  };
  
  const handleAddNew = () => {
    setEditingUser(null);
    setShowForm(true);
  };

  const handleDialogChange = (isOpen: boolean) => {
    setShowForm(isOpen);
    if (!isOpen) {
      setEditingUser(null);
    }
  }
  
  const changeUserRole = async (targetUser: UserProfile, newRole: UserRole) => {
    if (!db || !loggedInUser || targetUser.uid === loggedInUser.uid) {
      alert("You cannot change your own role.");
      return;
    }
    const { error } = await db
      .from("users")
      .update({ role: newRole })
      .eq("uid", targetUser.uid);
    if (error) throw error;
  };

  const handleDeleteUser = async (uid: string) => {
    if (!db || !loggedInUser || uid === loggedInUser.uid) {
        alert("You cannot delete your own account.");
        return;
    }
    if (confirm("Are you sure you want to delete this user's profile? This action is irreversible.")) {
        const { error } = await db.from("users").delete().eq("uid", uid);
        if (error) throw error;
    }
  };

  if (authLoading || dataLoading) {
    return (
        <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-cyan-400" />
            <p className="ml-2">Loading Users...</p>
        </div>
    );
  }
  
  if (loggedInUser?.role !== 'admin') {
    return (
        <div className="container mx-auto p-6 text-center">
            <Ban className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">Access Denied</h1>
            <p>You do not have permission to view this page.</p>
        </div>
    )
  }
  
  const totalUsers = users.length;
  const adminUsers = users.filter((u) => u.role === "admin").length;
  const reporterUsers = users.filter((u) => u.role === "reporter").length;

  return (
    <div className="container mx-auto p-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-bold text-slate-100 mb-2">User Management</h1>
          <p className="text-slate-400">Add, edit, and manage system users and their roles.</p>
        </div>
        <Dialog open={showForm} onOpenChange={handleDialogChange}>
          <DialogTrigger asChild>
            <Button onClick={handleAddNew} className="gap-2">
              <Plus className="w-4 h-4" /> Add User
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[525px] bg-gray-800 border-gray-700 text-gray-300">
            <DialogHeader>
              <DialogTitle className="text-cyan-400">{editingUser ? "Edit User" : "Add New User"}</DialogTitle>
            </DialogHeader>
            <UserForm user={editingUser} onSaved={() => handleDialogChange(false)} onCancel={() => handleDialogChange(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card className="bg-slate-800 border-slate-700 text-slate-300"><CardHeader><CardTitle>Total Users</CardTitle></CardHeader><CardContent><p className="text-3xl font-bold">{totalUsers}</p></CardContent></Card>
        <Card className="bg-slate-800 border-slate-700 text-slate-300"><CardHeader><CardTitle>Administrators</CardTitle></CardHeader><CardContent><p className="text-3xl font-bold">{adminUsers}</p></CardContent></Card>
        <Card className="bg-slate-800 border-slate-700 text-slate-300"><CardHeader><CardTitle>Reporters</CardTitle></CardHeader><CardContent><p className="text-3xl font-bold">{reporterUsers}</p></CardContent></Card>
      </div>
      
      <Card className="mb-6 bg-slate-800 border-slate-700">
        <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input placeholder="Search by name or email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 bg-gray-900 border-gray-600 text-white focus:ring-2 focus:ring-cyan-500" />
          </div>
          <Select value={roleFilter} onValueChange={(value) => setRoleFilter(value as UserRole | "all")}>
            <SelectTrigger className="w-full md:w-48 bg-gray-900 border-gray-600 text-white focus:ring-2 focus:ring-cyan-500"><SelectValue placeholder="Filter by role" /></SelectTrigger>
            <SelectContent className="bg-gray-800 border-gray-700 text-gray-300">
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="admin">Administrators</SelectItem>
              <SelectItem value="reporter">Reporters</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUsers.map((user) => (
          <Card key={user.uid} className="bg-slate-800 border-slate-700 text-slate-300">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{user.name}</CardTitle>
                  <p className="text-sm text-slate-400">{user.email}</p>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild><Button variant="ghost" size="sm" className="h-8 w-8 p-0"><MoreHorizontal className="w-4 h-4" /></Button></DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-gray-800 border-gray-700 text-gray-300">
                    <DropdownMenuItem onClick={() => handleEdit(user)}><Edit3 className="w-4 h-4 mr-2" />Edit</DropdownMenuItem>
                    <DropdownMenuSub>
                      <DropdownMenuSubTrigger>
                        <Shield className="w-4 h-4 mr-2" />
                        <span>Change Role</span>
                      </DropdownMenuSubTrigger>
                      <DropdownMenuPortal>
                        <DropdownMenuSubContent className="bg-gray-800 border-gray-700 text-gray-300">
                          <DropdownMenuItem onClick={() => changeUserRole(user, 'admin')} disabled={user.role === 'admin' || user.uid === loggedInUser?.uid}>
                            Administrator
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => changeUserRole(user, 'reporter')} disabled={user.role === 'reporter' || user.uid === loggedInUser?.uid}>
                            Reporter
                          </DropdownMenuItem>
                        </DropdownMenuSubContent>
                      </DropdownMenuPortal>
                    </DropdownMenuSub>
                    <DropdownMenuItem onClick={() => handleDeleteUser(user.uid)} className="text-red-500" disabled={user.uid === loggedInUser?.uid}>
                      <UserX className="w-4 h-4 mr-2" />Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </CardHeader>
            <CardContent>
              <Badge variant={user.role === 'admin' ? 'default' : 'secondary'}>{user.role}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
       {filteredUsers.length === 0 && !dataLoading && (
          <div className="text-center py-12 text-slate-400">
            <p>No users found.</p>
          </div>
        )}
    </div>
  );
}
