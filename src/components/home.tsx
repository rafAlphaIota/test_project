import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Bell, ChevronDown, LogOut, Settings, User, Users } from "lucide-react";
import LeadSearchForm from "./LeadSearchForm";
import LeadResultsTable from "./LeadResultsTable";
import AuthForm from "./AuthForm";
import { useAuth } from "@/contexts/AuthContext";

interface HomeProps {
  isAuthenticated?: boolean;
  user?: {
    name: string;
    email: string;
    avatar?: string;
  };
}

const Home: React.FC<HomeProps> = ({
  isAuthenticated = false,
  user = { name: "John Doe", email: "john@example.com" },
}) => {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleSearch = (criteria: string, platforms: string[]) => {
    setIsLoading(true);

    // Simulate API call with timeout
    setTimeout(() => {
      // Mock data for demonstration
      const mockResults = Array(10)
        .fill(null)
        .map((_, i) => ({
          id: `lead-${i}`,
          name: `Lead Person ${i + 1}`,
          company: `Company ${String.fromCharCode(65 + (i % 26))}`,
          position: ["CEO", "CTO", "CMO", "COO", "CFO"][i % 5],
          email: `lead${i + 1}@company${String.fromCharCode(65 + (i % 26)).toLowerCase()}.com`,
          phone: `+1 (555) ${100 + i}-${1000 + i}`,
          platform: platforms[i % platforms.length],
          relevanceScore: Math.floor(Math.random() * 100),
        }));

      setSearchResults(mockResults);
      setIsLoading(false);
    }, 1500);
  };

  const handleLogin = () => {
    setShowAuthModal(false);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="rounded-full bg-primary p-1">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-primary-foreground"
              >
                <path d="M18 8L22 12L18 16" />
                <path d="M2 12H22" />
                <path d="M6 8L2 12L6 16" />
              </svg>
            </div>
            <h1 className="text-xl font-bold">LeadScraper</h1>
          </div>

          {isAuthenticated ? (
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon">
                <Bell className="h-5 w-5" />
              </Button>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/users")}
                className="flex items-center gap-2"
              >
                <Users className="h-4 w-4" />
                Users
              </Button>

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2">
                    <Avatar className="h-8 w-8">
                      <AvatarImage
                        src={
                          user.avatar ||
                          "https://api.dicebear.com/7.x/avataaars/svg?seed=John"
                        }
                        alt={user.name}
                      />
                      <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <span>{user.name}</span>
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => navigate("/profile")}>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/settings")}>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={signOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Logout</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => navigate("/auth")}>
                Log in
              </Button>
              <Button onClick={() => navigate("/auth")}>Sign up</Button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-6">
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Lead Generation Dashboard</CardTitle>
          </CardHeader>
          <CardContent>
            <LeadSearchForm onSearch={handleSearch} isLoading={isLoading} />
          </CardContent>
        </Card>

        <LeadResultsTable data={searchResults} isLoading={isLoading} />
      </main>

      {/* Auth Modal */}
      {showAuthModal && (
        <AuthForm
          onLogin={handleLogin}
          onClose={() => setShowAuthModal(false)}
        />
      )}
    </div>
  );
};

export default Home;
