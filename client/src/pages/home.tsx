import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Navigation from "@/components/navigation";
import type { User } from "@shared/schema";

export default function Home() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const typedUser = user as User | undefined;

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-3xl font-bold" data-testid="text-welcome">
            Welcome back, {typedUser?.firstName || typedUser?.email}!
          </h1>
          <p className="text-muted-foreground mt-2">
            {typedUser?.userType === 'donor' 
              ? "Ready to share some food with your community?" 
              : "Let's find some great food options for you."}
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {typedUser?.userType === 'donor' ? (
            <>
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <i className="fas fa-plus text-primary"></i>
                    <span>Create Listing</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">
                    Post surplus food to share with those in need.
                  </p>
                  <Link href="/donor-dashboard">
                    <Button className="w-full" data-testid="button-create-listing">
                      Create New Listing
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <i className="fas fa-list text-secondary"></i>
                    <span>My Donations</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">
                    View and manage your active food listings.
                  </p>
                  <Link href="/donor-dashboard">
                    <Button variant="outline" className="w-full" data-testid="button-view-donations">
                      View My Donations
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </>
          ) : (
            <>
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <i className="fas fa-search text-primary"></i>
                    <span>Browse Food</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">
                    Find available food donations in your area.
                  </p>
                  <Link href="/browse-food">
                    <Button className="w-full" data-testid="button-browse-food">
                      Browse Available Food
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <i className="fas fa-clock text-secondary"></i>
                    <span>My Claims</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">
                    Track your claimed food items and pickup status.
                  </p>
                  <Link href="/recipient-dashboard">
                    <Button variant="outline" className="w-full" data-testid="button-view-claims">
                      View My Claims
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </>
          )}

          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <i className="fas fa-comments text-accent"></i>
                <span>Messages</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Coordinate with {typedUser?.userType === 'donor' ? 'recipients' : 'donors'} for pickup details.
              </p>
              <Link href={typedUser?.userType === 'donor' ? '/donor-dashboard' : '/recipient-dashboard'}>
                <Button variant="outline" className="w-full" data-testid="button-view-messages">
                  View Messages
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        <div className="mt-12">
          <h2 className="text-xl font-semibold mb-6">Quick Stats</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4 text-center">
              <div className="text-2xl font-bold text-primary" data-testid="text-total-listings">24</div>
              <div className="text-sm text-muted-foreground">
                {typedUser?.userType === 'donor' ? 'Total Donations' : 'Available Items'}
              </div>
            </Card>
            <Card className="p-4 text-center">
              <div className="text-2xl font-bold text-secondary" data-testid="text-this-month">8</div>
              <div className="text-sm text-muted-foreground">This Month</div>
            </Card>
            <Card className="p-4 text-center">
              <div className="text-2xl font-bold text-accent" data-testid="text-active-users">156</div>
              <div className="text-sm text-muted-foreground">Active Users</div>
            </Card>
            <Card className="p-4 text-center">
              <div className="text-2xl font-bold text-destructive" data-testid="text-meals-saved">342</div>
              <div className="text-sm text-muted-foreground">Meals Saved</div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
