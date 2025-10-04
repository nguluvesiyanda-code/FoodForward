import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import Navigation from "@/components/navigation";
import type { User } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertFoodListingSchema } from "@shared/schema";
import type { FoodListing } from "@shared/schema";
import { z } from "zod";

const formSchema = insertFoodListingSchema.extend({
  expirationDate: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

export default function DonorDashboard() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const typedUser = user as User | undefined;
  const { toast } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);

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

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      description: "",
      foodType: "",
      quantity: "",
      pickupLocation: "",
      dietaryInfo: "",
      servingSize: "",
      photoUrl: "",
    },
  });

  const { data: listings, isLoading: listingsLoading } = useQuery({
    queryKey: ["/api/food-listings"],
    enabled: !!typedUser?.id,
  });

  const createListingMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const payload = {
        ...data,
        expirationDate: data.expirationDate ? new Date(data.expirationDate) : undefined,
      };
      return await apiRequest("POST", "/api/food-listings", payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/food-listings"] });
      toast({
        title: "Success!",
        description: "Your food listing has been created.",
      });
      setDialogOpen(false);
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
        description: "Failed to create listing. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateListingMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return await apiRequest("PATCH", `/api/food-listings/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/food-listings"] });
      toast({
        title: "Success!",
        description: "Listing updated successfully.",
      });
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
        description: "Failed to update listing.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    createListingMutation.mutate(data);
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
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold" data-testid="text-donor-dashboard">Donor Dashboard</h1>
            <p className="text-muted-foreground mt-2">Manage your food donations and help fight hunger</p>
          </div>
          
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center space-x-2" data-testid="button-new-listing">
                <i className="fas fa-plus"></i>
                <span>New Listing</span>
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Food Listing</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Title</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Fresh Bakery Items" {...field} data-testid="input-title" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="foodType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Food Type</FormLabel>
                          <FormControl>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <SelectTrigger data-testid="select-food-type">
                                <SelectValue placeholder="Select food type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="bakery">Bakery Items</SelectItem>
                                <SelectItem value="produce">Fresh Produce</SelectItem>
                                <SelectItem value="prepared">Prepared Meals</SelectItem>
                                <SelectItem value="pantry">Pantry Items</SelectItem>
                                <SelectItem value="dairy">Dairy Products</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Describe the food items, condition, and any special notes..."
                            {...field}
                            data-testid="textarea-description"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="quantity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Quantity</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., 10 lbs, Serves 20" {...field} data-testid="input-quantity" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="servingSize"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Serving Size (optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Serves 15 people" {...field} data-testid="input-serving-size" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="pickupLocation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Pickup Location</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Provide detailed pickup address and any special instructions..."
                            {...field}
                            data-testid="textarea-pickup-location"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="expirationDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Expiration Date (optional)</FormLabel>
                          <FormControl>
                            <Input type="datetime-local" {...field} data-testid="input-expiration-date" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="dietaryInfo"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Dietary Info (optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Vegetarian, Gluten-free" {...field} data-testid="input-dietary-info" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="photoUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Photo URL (optional)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="https://example.com/photo.jpg" 
                            {...field}
                            data-testid="input-photo-url"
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
                      onClick={() => setDialogOpen(false)}
                      data-testid="button-cancel"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createListingMutation.isPending}
                      data-testid="button-create"
                    >
                      {createListingMutation.isPending ? "Creating..." : "Create Listing"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        {listingsLoading ? (
          <div className="text-center py-12" data-testid="text-loading">Loading your listings...</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings?.length ? (
              listings.map((listing: FoodListing) => (
                <Card key={listing.id} className="hover:shadow-md transition-shadow">
                  {listing.photoUrl && (
                    <img 
                      src={listing.photoUrl} 
                      alt={listing.title}
                      className="w-full h-48 object-cover rounded-t-lg"
                    />
                  )}
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg" data-testid={`text-listing-title-${listing.id}`}>
                        {listing.title}
                      </CardTitle>
                      <Badge 
                        variant={listing.status === 'available' ? 'default' : 
                                listing.status === 'claimed' ? 'secondary' : 'destructive'}
                        data-testid={`badge-status-${listing.id}`}
                      >
                        {listing.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-sm mb-4" data-testid={`text-description-${listing.id}`}>
                      {listing.description}
                    </p>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center space-x-2">
                        <i className="fas fa-utensils text-muted-foreground"></i>
                        <span data-testid={`text-food-type-${listing.id}`}>{listing.foodType}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <i className="fas fa-weight text-muted-foreground"></i>
                        <span data-testid={`text-quantity-${listing.id}`}>{listing.quantity}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <i className="fas fa-map-marker-alt text-muted-foreground"></i>
                        <span className="truncate" data-testid={`text-location-${listing.id}`}>
                          {listing.pickupLocation}
                        </span>
                      </div>
                      {listing.expirationDate && (
                        <div className="flex items-center space-x-2">
                          <i className="fas fa-clock text-muted-foreground"></i>
                          <span data-testid={`text-expiration-${listing.id}`}>
                            Expires: {new Date(listing.expirationDate).toLocaleDateString()}
                          </span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex space-x-2 mt-4">
                      {listing.status === 'available' && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => updateListingMutation.mutate({ id: listing.id, status: 'expired' })}
                          disabled={updateListingMutation.isPending}
                          data-testid={`button-mark-expired-${listing.id}`}
                        >
                          Mark Expired
                        </Button>
                      )}
                      {listing.status === 'claimed' && (
                        <Button 
                          size="sm"
                          onClick={() => updateListingMutation.mutate({ id: listing.id, status: 'completed' })}
                          disabled={updateListingMutation.isPending}
                          data-testid={`button-mark-completed-${listing.id}`}
                        >
                          Mark Completed
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <div className="text-muted-foreground mb-4" data-testid="text-no-listings">
                  You haven't created any food listings yet.
                </div>
                <Button onClick={() => setDialogOpen(true)} data-testid="button-create-first-listing">
                  Create Your First Listing
                </Button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
