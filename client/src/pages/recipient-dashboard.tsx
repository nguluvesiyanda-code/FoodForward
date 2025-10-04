import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import type { FoodClaim } from "@shared/schema";

export default function RecipientDashboard() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();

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

  const { data: claims, isLoading: claimsLoading, error } = useQuery({
    queryKey: ["/api/food-claims"],
    enabled: !!user?.id,
    retry: false,
  });

  useEffect(() => {
    if (error && isUnauthorizedError(error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [error, toast]);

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
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-recipient-dashboard">Recipient Dashboard</h1>
            <p className="text-muted-foreground mt-2">Track your claimed food items and find new donations</p>
          </div>
          
          <Link href="/browse-food">
            <Button className="flex items-center space-x-2" data-testid="button-browse-food">
              <i className="fas fa-search"></i>
              <span>Browse Food</span>
            </Button>
          </Link>
        </div>

        <div className="grid md:grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <i className="fas fa-chart-bar text-primary"></i>
                <span>Your Activity</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary" data-testid="text-total-claims">
                    {claims?.length || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">Total Claims</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-secondary" data-testid="text-pending-claims">
                    {claims?.filter((claim: FoodClaim) => claim.status === 'pending').length || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">Pending</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent" data-testid="text-accepted-claims">
                    {claims?.filter((claim: FoodClaim) => claim.status === 'accepted').length || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">Accepted</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600" data-testid="text-completed-claims">
                    {claims?.filter((claim: FoodClaim) => claim.status === 'completed').length || 0}
                  </div>
                  <div className="text-sm text-muted-foreground">Completed</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <i className="fas fa-lightbulb text-secondary"></i>
                <span>Quick Tips</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start space-x-2">
                  <i className="fas fa-check text-primary mt-1"></i>
                  <span>Check available food listings daily for fresh donations</span>
                </li>
                <li className="flex items-start space-x-2">
                  <i className="fas fa-check text-primary mt-1"></i>
                  <span>Message donors promptly to coordinate pickup times</span>
                </li>
                <li className="flex items-start space-x-2">
                  <i className="fas fa-check text-primary mt-1"></i>
                  <span>Arrive on time for scheduled pickups to build trust</span>
                </li>
                <li className="flex items-start space-x-2">
                  <i className="fas fa-check text-primary mt-1"></i>
                  <span>Leave feedback to help improve the community</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-6">My Food Claims</h2>
          
          {claimsLoading ? (
            <div className="text-center py-12" data-testid="text-loading">Loading your claims...</div>
          ) : (
            <div className="space-y-4">
              {claims?.length ? (
                claims.map((claim: FoodClaim) => (
                  <Card key={claim.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-semibold text-lg" data-testid={`text-claim-title-${claim.id}`}>
                            Food Listing #{claim.foodListingId.slice(-8)}
                          </h3>
                          <p className="text-muted-foreground text-sm" data-testid={`text-claim-date-${claim.id}`}>
                            Claimed on {new Date(claim.claimedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge 
                          variant={claim.status === 'accepted' ? 'default' : 
                                  claim.status === 'pending' ? 'secondary' : 
                                  claim.status === 'completed' ? 'outline' : 'destructive'}
                          data-testid={`badge-claim-status-${claim.id}`}
                        >
                          {claim.status}
                        </Badge>
                      </div>
                      
                      {claim.message && (
                        <div className="mb-4">
                          <h4 className="text-sm font-medium mb-1">Your Message:</h4>
                          <p className="text-muted-foreground text-sm" data-testid={`text-claim-message-${claim.id}`}>
                            {claim.message}
                          </p>
                        </div>
                      )}
                      
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <i className="fas fa-clock"></i>
                        <span data-testid={`text-claim-status-${claim.id}`}>
                          {claim.status === 'pending' && 'Waiting for donor approval'}
                          {claim.status === 'accepted' && 'Ready for pickup - contact donor'}
                          {claim.status === 'rejected' && 'Request was declined'}
                          {claim.status === 'completed' && 'Successfully completed'}
                        </span>
                      </div>
                      
                      {claim.status === 'accepted' && (
                        <div className="mt-4">
                          <Button size="sm" variant="outline" data-testid={`button-message-donor-${claim.id}`}>
                            <i className="fas fa-comment mr-2"></i>
                            Message Donor
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))
              ) : (
                <div className="text-center py-12">
                  <div className="text-muted-foreground mb-4" data-testid="text-no-claims">
                    You haven't claimed any food items yet.
                  </div>
                  <Link href="/browse-food">
                    <Button data-testid="button-start-browsing">
                      Start Browsing Available Food
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
