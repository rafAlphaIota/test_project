import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/lib/supabase";
import {
  Settings as SettingsIcon,
  CreditCard,
  Bell,
  Shield,
  Users,
  Download,
  Trash2,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface UserProfile {
  id: string;
  email: string;
  name: string;
  subscription_plan: string;
  subscription_status: string;
  organization_name?: string;
  organization_role: string;
  created_at: string;
}

export default function SettingsPage() {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notifications, setNotifications] = useState({
    email: true,
    push: false,
    marketing: true,
  });
  const [privacy, setPrivacy] = useState({
    profileVisible: true,
    dataSharing: false,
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
    } catch (error: any) {
      console.error("Error fetching profile:", error.message);
    } finally {
      setIsLoading(false);
    }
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

  const handleDeleteAccount = async () => {
    if (
      window.confirm(
        "Are you sure you want to delete your account? This action cannot be undone.",
      )
    ) {
      try {
        // In a real app, you'd call an API to delete the account
        await signOut();
        alert("Account deletion requested. You have been logged out.");
      } catch (error) {
        console.error("Error deleting account:", error);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="container max-w-4xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <p>Loading settings...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="container max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <SettingsIcon className="h-8 w-8" />
            Settings
          </h1>
          <p className="text-muted-foreground">
            Manage your account preferences and subscription
          </p>
        </div>

        {/* Subscription Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Subscription & Billing
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {profile && (
              <>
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

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <h5 className="font-medium mb-2">Current Plan Features</h5>
                    <ul className="text-sm text-muted-foreground space-y-1">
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
                    <h5 className="font-medium mb-2">Billing Information</h5>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>
                        <strong>Amount:</strong>{" "}
                        {profile.subscription_plan === "starter" && "$29/month"}
                        {profile.subscription_plan === "professional" &&
                          "$79/month"}
                        {profile.subscription_plan === "enterprise" &&
                          "$199/month"}
                      </p>
                      <p>
                        <strong>Next billing:</strong>{" "}
                        {new Date(
                          Date.now() + 30 * 24 * 60 * 60 * 1000,
                        ).toLocaleDateString()}
                      </p>
                      <p>
                        <strong>Payment method:</strong> •••• 4242
                      </p>
                    </div>
                  </div>

                  <div>
                    <h5 className="font-medium mb-2">Usage This Month</h5>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>
                        <strong>Leads generated:</strong> 45 /{" "}
                        {profile.subscription_plan === "starter"
                          ? "100"
                          : profile.subscription_plan === "professional"
                            ? "500"
                            : "Unlimited"}
                      </p>
                      <p>
                        <strong>Exports:</strong> 12
                      </p>
                      <p>
                        <strong>API calls:</strong>{" "}
                        {profile.subscription_plan === "enterprise"
                          ? "234"
                          : "N/A"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button variant="outline">Change Plan</Button>
                  <Button variant="outline">Update Payment Method</Button>
                  <Button variant="outline">Download Invoice</Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Organization Settings */}
        {profile?.organization_name && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Organization Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h5 className="font-medium mb-2">Organization Details</h5>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>
                      <strong>Name:</strong> {profile.organization_name}
                    </p>
                    <p>
                      <strong>Your Role:</strong> {profile.organization_role}
                    </p>
                    <p>
                      <strong>Members:</strong> 5 active users
                    </p>
                  </div>
                </div>
                <div>
                  <h5 className="font-medium mb-2">Team Management</h5>
                  <div className="space-y-2">
                    <Button variant="outline" size="sm">
                      Invite Members
                    </Button>
                    <Button variant="outline" size="sm">
                      Manage Roles
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Notification Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notification Preferences
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="email-notifications">
                    Email Notifications
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Receive email updates about your account and leads
                  </p>
                </div>
                <Switch
                  id="email-notifications"
                  checked={notifications.email}
                  onCheckedChange={(checked) =>
                    setNotifications({ ...notifications, email: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="push-notifications">Push Notifications</Label>
                  <p className="text-sm text-muted-foreground">
                    Get notified when new leads are found
                  </p>
                </div>
                <Switch
                  id="push-notifications"
                  checked={notifications.push}
                  onCheckedChange={(checked) =>
                    setNotifications({ ...notifications, push: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="marketing-emails">Marketing Emails</Label>
                  <p className="text-sm text-muted-foreground">
                    Receive tips, updates, and promotional content
                  </p>
                </div>
                <Switch
                  id="marketing-emails"
                  checked={notifications.marketing}
                  onCheckedChange={(checked) =>
                    setNotifications({ ...notifications, marketing: checked })
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Privacy & Security */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Privacy & Security
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="profile-visible">Public Profile</Label>
                  <p className="text-sm text-muted-foreground">
                    Make your profile visible to other users
                  </p>
                </div>
                <Switch
                  id="profile-visible"
                  checked={privacy.profileVisible}
                  onCheckedChange={(checked) =>
                    setPrivacy({ ...privacy, profileVisible: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="data-sharing">Data Sharing</Label>
                  <p className="text-sm text-muted-foreground">
                    Allow anonymous usage data to improve our service
                  </p>
                </div>
                <Switch
                  id="data-sharing"
                  checked={privacy.dataSharing}
                  onCheckedChange={(checked) =>
                    setPrivacy({ ...privacy, dataSharing: checked })
                  }
                />
              </div>
            </div>

            <Separator />

            <div className="space-y-2">
              <h5 className="font-medium">Security Actions</h5>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  Change Password
                </Button>
                <Button variant="outline" size="sm">
                  Enable 2FA
                </Button>
                <Button variant="outline" size="sm">
                  <Download className="mr-2 h-4 w-4" />
                  Export Data
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Danger Zone */}
        <Card className="border-red-200">
          <CardHeader>
            <CardTitle className="text-red-600 flex items-center gap-2">
              <Trash2 className="h-5 w-5" />
              Danger Zone
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Alert variant="destructive">
              <AlertDescription>
                Once you delete your account, there is no going back. Please be
                certain.
              </AlertDescription>
            </Alert>
            <div className="mt-4">
              <Button variant="destructive" onClick={handleDeleteAccount}>
                Delete Account
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
