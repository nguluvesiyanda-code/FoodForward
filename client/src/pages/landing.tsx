import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function Landing() {
  const { toast } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleDonorSignup = () => {
    window.location.href = "/api/login";
  };

  const handleRecipientSignup = () => {
    window.location.href = "/api/login";
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Message sent!",
      description: "We'll get back to you within 24 hours.",
    });
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <i className="fas fa-utensils text-primary-foreground text-sm"></i>
              </div>
              <span className="text-xl font-bold text-foreground">FoodForward</span>
            </div>
            
            <div className="hidden md:flex items-center space-x-8">
              <button 
                onClick={() => scrollToSection('how-it-works')}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                How It Works
              </button>
              <button 
                onClick={() => scrollToSection('impact')}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                Impact
              </button>
              <button 
                onClick={() => scrollToSection('about')}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                About
              </button>
              <button 
                onClick={() => scrollToSection('contact')}
                className="text-muted-foreground hover:text-foreground transition-colors"
              >
                Contact
              </button>
            </div>
            
            <div className="flex items-center space-x-3">
              <Button 
                variant="ghost" 
                onClick={() => window.location.href = "/api/login"}
                data-testid="button-login"
              >
                Login
              </Button>
              <Button 
                onClick={() => window.location.href = "/api/login"}
                data-testid="button-get-started"
              >
                Get Started
              </Button>
              <button 
                className="md:hidden text-muted-foreground"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                data-testid="button-mobile-menu"
              >
                <i className="fas fa-bars"></i>
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative gradient-bg hero-pattern py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h1 className="text-4xl lg:text-6xl font-bold leading-tight">
                  Fighting Hunger,
                  <span className="text-primary"> Reducing Waste</span>
                </h1>
                <p className="text-xl text-muted-foreground leading-relaxed">
                  Connect your surplus food with those in need. FoodForward bridges the gap between food donors and recipients, creating a stronger, more sustainable community.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  size="lg"
                  onClick={handleDonorSignup}
                  className="flex items-center space-x-2"
                  data-testid="button-start-donating"
                >
                  <i className="fas fa-hand-holding-heart"></i>
                  <span>Start Donating</span>
                </Button>
                <Button 
                  size="lg"
                  variant="secondary"
                  onClick={handleRecipientSignup}
                  className="flex items-center space-x-2"
                  data-testid="button-find-food"
                >
                  <i className="fas fa-search"></i>
                  <span>Find Food</span>
                </Button>
              </div>
              
              <div className="flex items-center space-x-8 pt-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary" data-testid="text-meals-shared">50K+</div>
                  <div className="text-sm text-muted-foreground">Meals Shared</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-secondary" data-testid="text-waste-reduced">25 Tons</div>
                  <div className="text-sm text-muted-foreground">Waste Reduced</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent" data-testid="text-active-users">2.5K</div>
                  <div className="text-sm text-muted-foreground">Active Users</div>
                </div>
              </div>
            </div>
            
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600" 
                alt="Community members sharing food" 
                className="rounded-2xl shadow-2xl w-full h-auto"
              />
              
              <Card className="absolute -bottom-4 -left-4 p-4 shadow-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <i className="fas fa-heart text-primary text-lg"></i>
                  </div>
                  <div>
                    <div className="font-semibold text-sm">Maria's Kitchen</div>
                    <div className="text-xs text-muted-foreground">Shared 500+ meals</div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold">How FoodForward Works</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Our simple three-step process connects food donors with recipients seamlessly
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fas fa-plus text-primary text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold">List Your Food</h3>
              <p className="text-muted-foreground">
                Restaurants, stores, and individuals post surplus food with photos, quantities, and pickup details.
              </p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fas fa-search text-secondary text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold">Find & Claim</h3>
              <p className="text-muted-foreground">
                Recipients browse available food, filter by location and type, then claim what they need.
              </p>
            </div>
            
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <i className="fas fa-handshake text-accent text-2xl"></i>
              </div>
              <h3 className="text-xl font-semibold">Connect & Collect</h3>
              <p className="text-muted-foreground">
                Our messaging system helps coordinate pickup times and locations for a smooth exchange.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Food Showcase Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold">Available Food Right Now</h2>
            <p className="text-xl text-muted-foreground">
              See what's available in your community today
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="overflow-hidden">
              <img 
                src="https://images.unsplash.com/photo-1509440159596-0249088772ff?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=400" 
                alt="Fresh bakery items" 
                className="w-full h-48 object-cover"
              />
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">Fresh Bakery Items</h3>
                    <p className="text-sm text-muted-foreground">Sunrise Bakery</p>
                  </div>
                  <span className="bg-primary/10 text-primary px-2 py-1 rounded-full text-xs font-medium">
                    Available
                  </span>
                </div>
                
                <p className="text-muted-foreground text-sm mb-4">
                  Assorted pastries, croissants, and bread from today's batch. Perfect for families or organizations.
                </p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <i className="fas fa-map-marker-alt"></i>
                    <span>Downtown</span>
                    <span>•</span>
                    <span>Serves 15</span>
                  </div>
                  <Button size="sm" variant="ghost" className="text-primary" data-testid="button-claim-bakery">
                    Claim
                  </Button>
                </div>
              </div>
            </Card>

            <Card className="overflow-hidden">
              <img 
                src="https://images.unsplash.com/photo-1488459716781-31db52582fe9?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=400" 
                alt="Fresh vegetables and produce" 
                className="w-full h-48 object-cover"
              />
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">Fresh Produce</h3>
                    <p className="text-sm text-muted-foreground">Green Market Co</p>
                  </div>
                  <span className="bg-secondary/10 text-secondary px-2 py-1 rounded-full text-xs font-medium">
                    Available
                  </span>
                </div>
                
                <p className="text-muted-foreground text-sm mb-4">
                  Mix of seasonal vegetables and fruits. Great for families looking for healthy options.
                </p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <i className="fas fa-map-marker-alt"></i>
                    <span>Westside</span>
                    <span>•</span>
                    <span>20 lbs</span>
                  </div>
                  <Button size="sm" variant="ghost" className="text-primary" data-testid="button-claim-produce">
                    Claim
                  </Button>
                </div>
              </div>
            </Card>

            <Card className="overflow-hidden">
              <img 
                src="https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=400" 
                alt="Prepared meal containers" 
                className="w-full h-48 object-cover"
              />
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">Prepared Meals</h3>
                    <p className="text-sm text-muted-foreground">Bella's Restaurant</p>
                  </div>
                  <span className="bg-accent/10 text-accent px-2 py-1 rounded-full text-xs font-medium">
                    Available
                  </span>
                </div>
                
                <p className="text-muted-foreground text-sm mb-4">
                  Hot, ready-to-eat meals including pasta, salads, and soup portions from lunch prep.
                </p>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <i className="fas fa-map-marker-alt"></i>
                    <span>Midtown</span>
                    <span>•</span>
                    <span>Serves 25</span>
                  </div>
                  <Button size="sm" variant="ghost" className="text-primary" data-testid="button-claim-meals">
                    Claim
                  </Button>
                </div>
              </div>
            </Card>
          </div>
          
          <div className="text-center mt-12">
            <Button size="lg" onClick={() => window.location.href = "/api/login"} data-testid="button-view-all-food">
              View All Available Food
            </Button>
          </div>
        </div>
      </section>

      {/* Impact Section */}
      <section id="impact" className="py-24 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="text-3xl lg:text-4xl font-bold">Making a Real Impact</h2>
                <p className="text-xl text-muted-foreground">
                  Every meal shared through FoodForward creates a ripple effect of positive change in our communities.
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-2">
                  <div className="text-3xl font-bold text-primary" data-testid="text-meals-this-month">12,847</div>
                  <div className="text-sm text-muted-foreground">Meals shared this month</div>
                </div>
                <div className="space-y-2">
                  <div className="text-3xl font-bold text-secondary" data-testid="text-co2-saved">95 tons</div>
                  <div className="text-sm text-muted-foreground">CO₂ emissions prevented</div>
                </div>
                <div className="space-y-2">
                  <div className="text-3xl font-bold text-accent" data-testid="text-active-donors">486</div>
                  <div className="text-sm text-muted-foreground">Active food donors</div>
                </div>
                <div className="space-y-2">
                  <div className="text-3xl font-bold text-destructive" data-testid="text-families-helped">1,203</div>
                  <div className="text-sm text-muted-foreground">Families helped</div>
                </div>
              </div>
              
              <Card className="p-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-quote-left text-primary"></i>
                  </div>
                  <div className="space-y-2">
                    <p className="text-muted-foreground italic">
                      "FoodForward has been a lifeline for our shelter. We regularly receive fresh donations that help us serve nutritious meals to those in need."
                    </p>
                    <div className="text-sm font-medium">— Sarah Chen, Hope Shelter Director</div>
                  </div>
                </div>
              </Card>
            </div>
            
            <div className="space-y-6">
              <img 
                src="https://images.unsplash.com/photo-1593113598332-cd288d649433?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=500" 
                alt="Volunteers organizing food donations" 
                className="rounded-xl shadow-lg w-full h-auto"
              />
              
              <div className="grid grid-cols-2 gap-4">
                <img 
                  src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300" 
                  alt="Community food distribution" 
                  className="rounded-lg shadow-md w-full h-32 object-cover"
                />
                <img 
                  src="https://images.unsplash.com/photo-1488459716781-31db52582fe9?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=400&h=300" 
                  alt="Fresh produce donation" 
                  className="rounded-lg shadow-md w-full h-32 object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Registration CTA Section */}
      <section className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold">Join the FoodForward Community</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Whether you have food to share or need support, there's a place for you in our community
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
            <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20 p-8 text-center space-y-6">
              <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto">
                <i className="fas fa-hand-holding-heart text-primary text-2xl"></i>
              </div>
              
              <div className="space-y-3">
                <h3 className="text-2xl font-bold">I Want to Donate Food</h3>
                <p className="text-muted-foreground">
                  Share your surplus food with those who need it most. Perfect for restaurants, stores, farmers, and individuals.
                </p>
              </div>
              
              <ul className="text-left space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center space-x-2">
                  <i className="fas fa-check text-primary"></i>
                  <span>Easy listing with photos and details</span>
                </li>
                <li className="flex items-center space-x-2">
                  <i className="fas fa-check text-primary"></i>
                  <span>Direct messaging with recipients</span>
                </li>
                <li className="flex items-center space-x-2">
                  <i className="fas fa-check text-primary"></i>
                  <span>Track your impact and donations</span>
                </li>
                <li className="flex items-center space-x-2">
                  <i className="fas fa-check text-primary"></i>
                  <span>Tax deduction documentation</span>
                </li>
              </ul>
              
              <Button 
                className="w-full" 
                size="lg"
                onClick={handleDonorSignup}
                data-testid="button-signup-donor"
              >
                Sign Up as Donor
              </Button>
            </Card>
            
            <Card className="bg-gradient-to-br from-secondary/5 to-secondary/10 border-secondary/20 p-8 text-center space-y-6">
              <div className="w-16 h-16 bg-secondary/20 rounded-full flex items-center justify-center mx-auto">
                <i className="fas fa-search text-secondary text-2xl"></i>
              </div>
              
              <div className="space-y-3">
                <h3 className="text-2xl font-bold">I Need Food Support</h3>
                <p className="text-muted-foreground">
                  Find fresh, quality food in your community. Perfect for individuals, families, and organizations.
                </p>
              </div>
              
              <ul className="text-left space-y-2 text-sm text-muted-foreground">
                <li className="flex items-center space-x-2">
                  <i className="fas fa-check text-secondary"></i>
                  <span>Search and filter available food</span>
                </li>
                <li className="flex items-center space-x-2">
                  <i className="fas fa-check text-secondary"></i>
                  <span>Coordinate pickup times easily</span>
                </li>
                <li className="flex items-center space-x-2">
                  <i className="fas fa-check text-secondary"></i>
                  <span>Get notifications for new listings</span>
                </li>
                <li className="flex items-center space-x-2">
                  <i className="fas fa-check text-secondary"></i>
                  <span>Build relationships with donors</span>
                </li>
              </ul>
              
              <Button 
                className="w-full bg-secondary hover:bg-secondary/90" 
                size="lg"
                onClick={handleRecipientSignup}
                data-testid="button-signup-recipient"
              >
                Sign Up as Recipient
              </Button>
            </Card>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="text-3xl lg:text-4xl font-bold">About FoodForward</h2>
                <p className="text-xl text-muted-foreground leading-relaxed">
                  We believe that no food should go to waste when people in our communities are hungry. 
                  FoodForward was born from the simple idea that technology can bridge the gap between 
                  surplus and need.
                </p>
              </div>
              
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-bullseye text-primary"></i>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg">Our Mission</h3>
                    <p className="text-muted-foreground">
                      To eliminate food waste and hunger by creating meaningful connections between 
                      those who have surplus food and those who need it.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-eye text-secondary"></i>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg">Our Vision</h3>
                    <p className="text-muted-foreground">
                      A world where every community has access to fresh, nutritious food, 
                      and where food waste is a thing of the past.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-heart text-accent"></i>
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-semibold text-lg">Our Values</h3>
                    <p className="text-muted-foreground">
                      Community, sustainability, dignity, and transparency guide everything we do. 
                      We believe food sharing should strengthen communities.
                    </p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <img 
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=600" 
                alt="Team collaboration" 
                className="rounded-xl shadow-lg w-full h-auto"
              />
              
              <Card className="p-6 space-y-4">
                <h3 className="font-semibold text-lg">Founded in 2023</h3>
                <p className="text-muted-foreground text-sm">
                  Started by a team of engineers, social workers, and community advocates who 
                  witnessed firsthand the paradox of food waste and hunger coexisting in the same neighborhoods.
                </p>
                
                <div className="flex items-center space-x-4 pt-2">
                  <div className="text-center">
                    <div className="text-lg font-bold text-primary" data-testid="text-cities">12</div>
                    <div className="text-xs text-muted-foreground">Cities</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-secondary" data-testid="text-partners">85</div>
                    <div className="text-xs text-muted-foreground">Partners</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-accent" data-testid="text-volunteers">200+</div>
                    <div className="text-xs text-muted-foreground">Volunteers</div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold">Get In Touch</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Have questions, suggestions, or want to partner with us? We'd love to hear from you.
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-16">
            <div className="space-y-8">
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-envelope text-primary"></i>
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-semibold">Email Us</h3>
                    <p className="text-muted-foreground">hello@foodforward.com</p>
                    <p className="text-sm text-muted-foreground">We typically respond within 24 hours</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-phone text-secondary"></i>
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-semibold">Call Us</h3>
                    <p className="text-muted-foreground">+1 (555) 123-4567</p>
                    <p className="text-sm text-muted-foreground">Monday - Friday, 9 AM - 6 PM EST</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-map-marker-alt text-accent"></i>
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-semibold">Visit Us</h3>
                    <p className="text-muted-foreground">123 Community Drive<br />San Francisco, CA 94102</p>
                  </div>
                </div>
              </div>
              
              <Card className="bg-muted/50 p-6">
                <h3 className="font-semibold text-lg mb-4">For Organizations & Partners</h3>
                <p className="text-muted-foreground text-sm mb-4">
                  Interested in bulk donations, corporate partnerships, or integrating FoodForward 
                  into your organization's sustainability program?
                </p>
                <a href="mailto:partnerships@foodforward.com" className="text-primary hover:text-primary/80 font-medium text-sm">
                  partnerships@foodforward.com
                </a>
              </Card>
            </div>
            
            <Card className="p-8">
              <h3 className="font-semibold text-xl mb-6">Send Us a Message</h3>
              
              <form className="space-y-6" onSubmit={handleContactSubmit}>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>First Name</Label>
                    <Input data-testid="input-first-name" />
                  </div>
                  <div className="space-y-2">
                    <Label>Last Name</Label>
                    <Input data-testid="input-last-name" />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label>Email Address</Label>
                  <Input type="email" data-testid="input-email" />
                </div>
                
                <div className="space-y-2">
                  <Label>Subject</Label>
                  <Select>
                    <SelectTrigger data-testid="select-subject">
                      <SelectValue placeholder="Select a subject" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">General Inquiry</SelectItem>
                      <SelectItem value="partnership">Partnership Opportunity</SelectItem>
                      <SelectItem value="support">Technical Support</SelectItem>
                      <SelectItem value="feedback">Feedback</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-2">
                  <Label>Message</Label>
                  <Textarea 
                    rows={4} 
                    placeholder="Tell us how we can help..."
                    data-testid="textarea-message"
                  />
                </div>
                
                <Button type="submit" className="w-full" size="lg" data-testid="button-send-message">
                  Send Message
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted/30 border-t border-border py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <i className="fas fa-utensils text-primary-foreground text-sm"></i>
                </div>
                <span className="text-xl font-bold">FoodForward</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Connecting communities through food sharing, reducing waste, and fighting hunger together.
              </p>
              <div className="flex items-center space-x-4">
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  <i className="fab fa-facebook text-lg"></i>
                </a>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  <i className="fab fa-twitter text-lg"></i>
                </a>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  <i className="fab fa-instagram text-lg"></i>
                </a>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  <i className="fab fa-linkedin text-lg"></i>
                </a>
              </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-semibold">Platform</h3>
              <ul className="space-y-2 text-sm">
                <li><button onClick={() => scrollToSection('how-it-works')} className="text-muted-foreground hover:text-foreground transition-colors">How It Works</button></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors">For Donors</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors">For Recipients</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors">Safety Guidelines</a></li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-semibold">Company</h3>
              <ul className="space-y-2 text-sm">
                <li><button onClick={() => scrollToSection('about')} className="text-muted-foreground hover:text-foreground transition-colors">About Us</button></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors">Careers</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors">Press</a></li>
                <li><button onClick={() => scrollToSection('contact')} className="text-muted-foreground hover:text-foreground transition-colors">Contact</button></li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-semibold">Resources</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors">Help Center</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors">Terms of Service</a></li>
                <li><a href="#" className="text-muted-foreground hover:text-foreground transition-colors">Community Guidelines</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-border pt-8 mt-12">
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <p className="text-sm text-muted-foreground">
                © 2024 FoodForward. All rights reserved.
              </p>
              <div className="flex items-center space-x-6 text-sm text-muted-foreground">
                <span>Made with ❤️ for our communities</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
