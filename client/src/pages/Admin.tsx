import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Users, Shield, Zap, Lock, Trash2, Gift, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function Admin() {
  const { user } = useAuth();
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [showDialog, setShowDialog] = useState(false);
  const [newTier, setNewTier] = useState<"free" | "pro" | "owner">("pro");
  const [durationDays, setDurationDays] = useState(30);
  const [searchEmail, setSearchEmail] = useState("");

  // Fetch all users
  const { data: allUsers, isLoading, refetch } = trpc.admin.getAllUsers.useQuery(undefined, {
    enabled: user?.role === "admin",
  });

  // Mutations
  const changeUserTierMutation = trpc.admin.changeUserTier.useMutation({
    onSuccess: () => {
      toast.success("User tier updated successfully!");
      setShowDialog(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update user tier");
    },
  });

  const grantProAccessMutation = trpc.admin.grantProAccess.useMutation({
    onSuccess: () => {
      toast.success("PRO access granted successfully!");
      setShowDialog(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to grant PRO access");
    },
  });

  const revokeProAccessMutation = trpc.admin.revokeProAccess.useMutation({
    onSuccess: () => {
      toast.success("PRO access revoked successfully!");
      setShowDialog(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to revoke PRO access");
    },
  });

  const resetCounterMutation = trpc.admin.resetPromptCounter.useMutation({
    onSuccess: () => {
      toast.success("Prompt counter reset successfully!");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to reset counter");
    },
  });

  // Check if user is admin
  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-red-500" />
              Access Denied
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              Only administrators can access this page.
            </p>
            <Link href="/" asChild>
              <Button variant="outline" className="w-full">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to App
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const filteredUsers = allUsers?.filter((u) =>
    u.email?.toLowerCase().includes(searchEmail.toLowerCase())
  ) || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Back to App
          </Link>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-purple-500" />
            <span className="font-semibold">Admin Panel</span>
          </div>
        </div>
      </header>

      <main className="container py-8">
        {/* Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">User Management</h1>
          <p className="text-muted-foreground">
            Manage user tiers, grant PRO access, and view usage statistics
          </p>
        </div>

        {/* Search */}
        <div className="mb-6">
          <Input
            placeholder="Search by email..."
            value={searchEmail}
            onChange={(e) => setSearchEmail(e.target.value)}
            className="max-w-md"
          />
        </div>

        {/* Users Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              All Users ({filteredUsers.length})
            </CardTitle>
            <CardDescription>
              View and manage user subscriptions and access levels
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">
                Loading users...
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No users found
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-3 px-4 font-semibold">Email</th>
                      <th className="text-left py-3 px-4 font-semibold">Name</th>
                      <th className="text-left py-3 px-4 font-semibold">Tier</th>
                      <th className="text-left py-3 px-4 font-semibold">Prompts Used</th>
                      <th className="text-left py-3 px-4 font-semibold">Expires</th>
                      <th className="text-left py-3 px-4 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u.id} className="border-b border-border hover:bg-muted/50">
                        <td className="py-3 px-4">{u.email || "—"}</td>
                        <td className="py-3 px-4">{u.name || "—"}</td>
                        <td className="py-3 px-4">
                          <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${
                            u.tier === "owner" ? "bg-amber-500/20 text-amber-700" :
                            u.tier === "pro" ? "bg-purple-500/20 text-purple-700" :
                            "bg-gray-500/20 text-gray-700"
                          }`}>
                            {u.tier?.toUpperCase() || "FREE"}
                          </span>
                        </td>
                        <td className="py-3 px-4">{u.promptsUsed || 0}</td>
                        <td className="py-3 px-4 text-xs text-muted-foreground">
                          {u.subscriptionExpiresAt
                            ? new Date(u.subscriptionExpiresAt).toLocaleDateString()
                            : "—"}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedUser(u);
                                setNewTier(u.tier || "free");
                                setShowDialog(true);
                              }}
                            >
                              <Zap className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedUser(u);
                                grantProAccessMutation.mutate({
                                  userId: u.id.toString(),
                                  durationDays: 30,
                                });
                              }}
                              disabled={u.tier === "pro" || u.tier === "owner"}
                            >
                              <Gift className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                resetCounterMutation.mutate({
                                  userId: u.id.toString(),
                                });
                              }}
                            >
                              Reset
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Change Tier Dialog */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Change User Tier</DialogTitle>
              <DialogDescription>
                Update tier for {selectedUser?.email}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">New Tier</label>
                <Select value={newTier} onValueChange={(v: any) => setNewTier(v)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="free">FREE</SelectItem>
                    <SelectItem value="pro">PRO</SelectItem>
                    <SelectItem value="owner">OWNER</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {newTier === "pro" && (
                <div>
                  <label className="text-sm font-medium">Duration (days)</label>
                  <Input
                    type="number"
                    value={durationDays}
                    onChange={(e) => setDurationDays(parseInt(e.target.value))}
                    min="1"
                    max="365"
                  />
                </div>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setShowDialog(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  changeUserTierMutation.mutate({
                    userId: selectedUser?.id.toString(),
                    tier: newTier,
                  });
                }}
                disabled={changeUserTierMutation.isPending}
              >
                {changeUserTierMutation.isPending ? "Updating..." : "Update Tier"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
