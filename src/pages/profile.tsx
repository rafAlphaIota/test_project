import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import { User, Edit, Save, X } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface UserProfile {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  subscription_plan: string;
  subscription_status: string;
  organization_name?: string;
  organization_role: string;
  created_at: string;
}

export default function ProfilePage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    organization_name: "",
    organization_role: "",
  });

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .eq("id", user?.id)
        .single();

      if (error) throw error;

      setProfile(data);
      setEditForm({
        name: data.name || "",
        organization_name: data.organization_name || "",
        organization_role: data.organization_role || "member",
      });
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const { error } = await supabase
        .from("users")
        .update({
          name: editForm.name,
          organization_name: editForm.organization_name,
          organization_role: editForm.organization_role,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user?.id);

      if (error) throw error;

      setSuccess("Profile updated successfully!");
      setIsEditing(false);
      fetchProfile();
    } catch (error: any) {
      setError(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditForm({
      name: profile?.name || "",
      organization_name: profile?.organization_name || "",
      organization_role: profile?.organization_role || "member",
    });
    setError(null);
    setSuccess(null);
  };

  const getSubscriptionBadgeColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "inactive":
        return "bg-red-100 text-red-800";
      case "trial":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPlanDisplayName = (plan: string) => {
    switch (plan) {
      case "starter":
        return "Starter";
      case "professional":
        return "Professional";
      case "enterprise":
        return "Enterprise";
      default:
        return "Unknown";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="container max-w-4xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <p>Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="container max-w-4xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <p>Profile not found.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="container max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Profile</h1>
            <p className="text-muted-foreground">
              Manage your account settings and preferences
            </p>
          </div>
          {!isEditing && (
            <Button onClick={() => setIsEditing(true)}>
              <Edit className="mr-2 h-4 w-4" />
              Edit Profile
            </Button>
          )}
        </div>

        {/* Alerts */}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        {success && (
          <Alert className="border-green-200 bg-green-50">
            <AlertDescription className="text-green-800">
              {success}
            </AlertDescription>
          </Alert>
        )}

        {/* Profile Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-6">
              <Avatar className="h-20 w-20">
                <AvatarImage
                  src={
                    profile.avatar_url ||
                    `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.name}`
                  }
                  alt={profile.name}
                />
                <AvatarFallback className="text-lg">
                  {profile.name?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-1">
                <h3 className="text-xl font-semibold">{profile.name}</h3>
                <p className="text-muted-foreground">{profile.email}</p>
                <p className="text-sm text-muted-foreground">
                  Member since{" "}
                  {new Date(profile.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                {isEditing ? (
                  <Input
                    id="name"
                    value={editForm.name}
                    onChange={(e) =>
                      setEditForm({ ...editForm, name: e.target.value })
                    }
                    placeholder="Enter your full name"
                  />
                ) : (
                  <p className="text-sm p-2 bg-muted rounded">
                    {profile.name || "Not provided"}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <p className="text-sm p-2 bg-muted rounded">{profile.email}</p>
              </div>
            </div>

            {isEditing && (
              <div className="flex gap-2">
                <Button onClick={handleSave} disabled={isSaving}>
                  <Save className="mr-2 h-4 w-4" />
                  {isSaving ? "Saving..." : "Save Changes"}
                </Button>
                <Button variant="outline" onClick={handleCancel}>
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Subscription Information */}
        <Card>
          <CardHeader>
            <CardTitle>Subscription Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">
                  {getPlanDisplayName(profile.subscription_plan)} Plan
                </h4>
                <p className="text-sm text-muted-foreground">
                  Your current subscription plan
                </p>
              </div>
              <Badge
                className={getSubscriptionBadgeColor(
                  profile.subscription_status,
                )}
              >
                {profile.subscription_status.charAt(0).toUpperCase() +
                  profile.subscription_status.slice(1)}
              </Badge>
            </div>

            <Separator />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <p className="font-medium">Plan Features</p>
                <ul className="mt-2 space-y-1 text-muted-foreground">
                  {profile.subscription_plan === "starter" && (
                    <>
                      <li>• 100 leads per month</li>
                      <li>• 2 platforms</li>
                      <li>• Basic filtering</li>
                      <li>• CSV export</li>
                    </>
                  )}
                  {profile.subscription_plan === "professional" && (
                    <>
                      <li>• 500 leads per month</li>
                      <li>• All platforms</li>
                      <li>• Advanced filtering</li>
                      <li>• CSV & XLSX export</li>
                      <li>• Email verification</li>
                    </>
                  )}
                  {profile.subscription_plan === "enterprise" && (
                    <>
                      <li>• Unlimited leads</li>
                      <li>• All platforms</li>
                      <li>• Custom filtering</li>
                      <li>• All export formats</li>
                      <li>• API access</li>
                      <li>• Dedicated support</li>
                    </>
                  )}
                </ul>
              </div>
              <div>
                <p className="font-medium">Billing</p>
                <p className="mt-2 text-muted-foreground">
                  {profile.subscription_plan === "starter" && "$29/month"}
                  {profile.subscription_plan === "professional" && "$79/month"}
                  {profile.subscription_plan === "enterprise" && "$199/month"}
                </p>
              </div>
              <div>
                <p className="font-medium">Next Billing</p>
                <p className="mt-2 text-muted-foreground">
                  {new Date(
                    Date.now() + 30 * 24 * 60 * 60 * 1000,
                  ).toLocaleDateString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Organization Information */}
        <Card>
          <CardHeader>
            <CardTitle>Organization Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="organization_name">Organization Name</Label>
                {isEditing ? (
                  <Input
                    id="organization_name"
                    value={editForm.organization_name}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        organization_name: e.target.value,
                      })
                    }
                    placeholder="Enter organization name"
                  />
                ) : (
                  <p className="text-sm p-2 bg-muted rounded">
                    {profile.organization_name || "Not provided"}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="organization_role">Your Role</Label>
                {isEditing ? (
                  <Input
                    id="organization_role"
                    value={editForm.organization_role}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        organization_role: e.target.value,
                      })
                    }
                    placeholder="Enter your role"
                  />
                ) : (
                  <p className="text-sm p-2 bg-muted rounded">
                    {profile.organization_role || "member"}
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
