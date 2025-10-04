import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { FoodListing } from "@shared/schema";

interface FoodCardProps {
  listing: FoodListing;
  onClaim?: () => void;
  onUpdate?: (status: string) => void;
  showClaimButton?: boolean;
  showUpdateButtons?: boolean;
}

export default function FoodCard({ 
  listing, 
  onClaim, 
  onUpdate, 
  showClaimButton = false, 
  showUpdateButtons = false 
}: FoodCardProps) {
  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'available':
        return 'default';
      case 'claimed':
        return 'secondary';
      case 'completed':
        return 'outline';
      case 'expired':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'text-primary';
      case 'claimed':
        return 'text-secondary';
      case 'completed':
        return 'text-accent';
      case 'expired':
        return 'text-destructive';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow" data-testid={`card-food-${listing.id}`}>
      {listing.photoUrl && (
        <img 
          src={listing.photoUrl} 
          alt={listing.title}
          className="w-full h-48 object-cover"
          data-testid={`img-food-${listing.id}`}
        />
      )}
      
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="font-semibold text-lg" data-testid={`text-title-${listing.id}`}>
              {listing.title}
            </h3>
            <p className="text-sm text-muted-foreground" data-testid={`text-donor-${listing.id}`}>
              Posted by donor
            </p>
          </div>
          <Badge 
            variant={getStatusVariant(listing.status)} 
            className="ml-2"
            data-testid={`badge-status-${listing.id}`}
          >
            {listing.status}
          </Badge>
        </div>
        
        {listing.description && (
          <p className="text-muted-foreground text-sm mb-4" data-testid={`text-description-${listing.id}`}>
            {listing.description}
          </p>
        )}
        
        <div className="space-y-2 text-sm mb-4">
          <div className="flex items-center space-x-2">
            <i className="fas fa-utensils text-muted-foreground w-4"></i>
            <span data-testid={`text-food-type-${listing.id}`}>{listing.foodType}</span>
          </div>
          <div className="flex items-center space-x-2">
            <i className="fas fa-weight-hanging text-muted-foreground w-4"></i>
            <span data-testid={`text-quantity-${listing.id}`}>{listing.quantity}</span>
          </div>
          <div className="flex items-center space-x-2">
            <i className="fas fa-map-marker-alt text-muted-foreground w-4"></i>
            <span className="truncate" data-testid={`text-location-${listing.id}`}>
              {listing.pickupLocation}
            </span>
          </div>
          {listing.expirationDate && (
            <div className="flex items-center space-x-2">
              <i className="fas fa-clock text-muted-foreground w-4"></i>
              <span className={new Date(listing.expirationDate) < new Date() ? 'text-destructive' : ''} data-testid={`text-expiration-${listing.id}`}>
                Expires: {new Date(listing.expirationDate).toLocaleDateString()}
              </span>
            </div>
          )}
          {listing.dietaryInfo && (
            <div className="flex items-center space-x-2">
              <i className="fas fa-leaf text-muted-foreground w-4"></i>
              <span data-testid={`text-dietary-${listing.id}`}>{listing.dietaryInfo}</span>
            </div>
          )}
          {listing.servingSize && (
            <div className="flex items-center space-x-2">
              <i className="fas fa-users text-muted-foreground w-4"></i>
              <span data-testid={`text-serving-${listing.id}`}>{listing.servingSize}</span>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div className="text-xs text-muted-foreground">
            <i className="fas fa-calendar-alt mr-1"></i>
            Posted {new Date(listing.createdAt).toLocaleDateString()}
          </div>
          
          <div className="flex space-x-2">
            {showClaimButton && listing.status === 'available' && (
              <Button 
                size="sm"
                onClick={onClaim}
                className="flex items-center space-x-1"
                data-testid={`button-claim-${listing.id}`}
              >
                <i className="fas fa-hand-paper text-xs"></i>
                <span>Claim</span>
              </Button>
            )}
            
            {showUpdateButtons && (
              <>
                {listing.status === 'available' && (
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => onUpdate?.('expired')}
                    data-testid={`button-mark-expired-${listing.id}`}
                  >
                    Mark Expired
                  </Button>
                )}
                {listing.status === 'claimed' && (
                  <Button 
                    size="sm"
                    onClick={() => onUpdate?.('completed')}
                    data-testid={`button-mark-completed-${listing.id}`}
                  >
                    Mark Completed
                  </Button>
                )}
              </>
            )}
          </div>
        </div>

        {listing.status === 'claimed' && (
          <div className="mt-3 p-3 bg-secondary/10 rounded-lg">
            <div className="flex items-center space-x-2 text-sm">
              <i className="fas fa-info-circle text-secondary"></i>
              <span className="text-secondary font-medium">
                This item has been claimed and is awaiting pickup.
              </span>
            </div>
          </div>
        )}

        {listing.status === 'expired' && (
          <div className="mt-3 p-3 bg-destructive/10 rounded-lg">
            <div className="flex items-center space-x-2 text-sm">
              <i className="fas fa-exclamation-triangle text-destructive"></i>
              <span className="text-destructive font-medium">
                This item has expired and is no longer available.
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
