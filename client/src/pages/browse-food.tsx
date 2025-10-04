import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/navigation";
import FoodCard from "@/components/food-card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertFoodClaimSchema } from "@shared/schema";
import type { FoodListing } from "@shared/schema";
import { z } from "zod";

const claimFormSchema = insertFoodClaimSchema.extend({
  message: z.string().optional(),
});

type ClaimFormData = z.infer<typeof claimFormSchema>;

export default function BrowseFood() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [foodTypeFilter, setFoodTypeFilter] = useState("");
  const [locationFilter, setLocationFilter] = useState("");
  const [selectedListing, setSelectedListing] = useState<FoodListing | null>(null);
  const [claimDialogOpen, setClaimDialogOpen] = useState(false);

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

  const form = useForm<ClaimFormData>({
    resolver: zodResolver(claimFormSchema),
    defaultValues: {
      message: "",
    },
  });

  const { data: listings, isLoading: listingsLoading, error } = useQuery({
    queryKey: ["/api/food-listings", { 
      status: 'available',
      search: searchTerm || undefined,
      foodType: foodTypeFilter || undefined,
      location: locationFilter || undefined,
    }],
    enabled: !!user?.id,
    retry: false,
  });

  const claimMutation = useMutation({
    mutationFn: async (data: ClaimFormData) => {
      return await apiRequest("POST", "/api/food-claims", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/food-listings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/food-claims"] });
      toast({
        title: "Success!",
        description: "Your claim has been submitted. The donor will be notified.",
      });
      setClaimDialogOpen(false);
      setSelectedListing(null);
      form.reset();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to claim food item. Please try again.",
        variant: "destructive",
      });
    },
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

  const handleClaimFood = (listing: FoodListing) => {
    setSelectedListing(listing);
    form.setValue("foodListingId", listing.id);
    setClaimDialogOpen(true);
  };

  const onSubmitClaim = (data: ClaimFormData) => {
    claimMutation.mutate(data);
  };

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
          <h1 className="text-3xl font-bold mb-2" data-testid="text-browse-food">Browse Available Food</h1>
          <p className="text-muted-foreground">Find fresh food donations in your community</p>
        </div>

        {/* Filters */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <div>
            <Input
              placeholder="Search food items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full"
              data-testid="input-search"
            />
          </div>
          <div>
            <Select value={foodTypeFilter} onValueChange={setFoodTypeFilter}>
              <SelectTrigger data-testid="select-food-type-filter">
                <SelectValue placeholder="Food type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Types</SelectItem>
                <SelectItem value="bakery">Bakery Items</SelectItem>
                <SelectItem value="produce">Fresh Produce</SelectItem>
                <SelectItem value="prepared">Prepared Meals</SelectItem>
                <SelectItem value="pantry">Pantry Items</SelectItem>
                <SelectItem value="dairy">Dairy Products</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Input
              placeholder="Location..."
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="w-full"
              data-testid="input-location-filter"
            />
          </div>
          <div>
            <Button 
              variant="outline" 
              onClick={() => {
                setSearchTerm("");
                setFoodTypeFilter("");
                setLocationFilter("");
              }}
              className="w-full"
              data-testid="button-clear-filters"
            >
              Clear Filters
            </Button>
          </div>
        </div>

        {/* Food Listings */}
        {listingsLoading ? (
          <div className="text-center py-12" data-testid="text-loading">Loading available food...</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings?.length ? (
              listings.map((listing: FoodListing) => (
                <FoodCard 
                  key={listing.id} 
                  listing={listing} 
                  onClaim={() => handleClaimFood(listing)}
                  showClaimButton={true}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <div className="text-muted-foreground mb-4" data-testid="text-no-food">
                  {searchTerm || foodTypeFilter || locationFilter 
                    ? "No food items match your search criteria."
                    : "No food items are currently available."}
                </div>
                {(searchTerm || foodTypeFilter || locationFilter) && (
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setSearchTerm("");
                      setFoodTypeFilter("");
                      setLocationFilter("");
                    }}
                    data-testid="button-clear-search"
                  >
                    Clear Search
                  </Button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Claim Dialog */}
        <Dialog open={claimDialogOpen} onOpenChange={setClaimDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Claim Food Item</DialogTitle>
            </DialogHeader>
            {selectedListing && (
              <div className="space-y-4">
                <div className="p-4 bg-muted/50 rounded-lg">
                  <h3 className="font-semibold" data-testid="text-claim-dialog-title">
                    {selectedListing.title}
                  </h3>
                  <p className="text-sm text-muted-foreground" data-testid="text-claim-dialog-description">
                    {selectedListing.description}
                  </p>
                  <div className="flex items-center space-x-4 mt-2 text-sm">
                    <span data-testid="text-claim-dialog-quantity">Quantity: {selectedListing.quantity}</span>
                    <span data-testid="text-claim-dialog-type">Type: {selectedListing.foodType}</span>
                  </div>
                </div>
                
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmitClaim)} className="space-y-4">
                    <FormField
                      control={form.control}
                      name="message"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Message to Donor (Optional)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Introduce yourself and let the donor know why you need this food..."
                              {...field}
                              data-testid="textarea-claim-message"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="flex justify-end space-x-2">
                      <Button 
                        type="button" 
                        variant="outline" 
                        onClick={() => setClaimDialogOpen(false)}
                        data-testid="button-cancel-claim"
                      >
                        Cancel
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={claimMutation.isPending}
                        data-testid="button-submit-claim"
                      >
                        {claimMutation.isPending ? "Claiming..." : "Claim Food"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
