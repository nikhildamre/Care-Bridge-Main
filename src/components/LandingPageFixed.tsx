import { useState } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { 
  Building2,
  Shield,
  Users,
  Clock,
  BarChart3,
  Smartphone,
  Globe,
  CheckCircle,
  Star,
  ArrowRight,
  Play,
  Menu,
  X,
  Heart,
  Stethoscope,
  FileText,
  Calendar,
  TestTube,
  Pill,
  Activity,
  Lock,
  Zap,
  Award,
  User,
  Mail,
  Phone,
  MapPin,
  Send
} from "lucide-react";

interface LandingPageProps {
  onLogin: () => void;
  onRequestDemo: () => void;
}

export function LandingPage({ onLogin, onRequestDemo }: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    organization: '',
    message: ''
  });

  const features = [
    {
      icon: <Users className="w-8 h-8" />,
      title: "Patient Management",
      description: "Comprehensive patient records with allergies, conditions, and medical history tracking."
    },
    {
      icon: <Calendar className="w-8 h-8" />,
      title: "Appointment Scheduling",
      description: "Smart scheduling system with conflict detection and automated reminders."
    },
    {
      icon: <Stethoscope className="w-8 h-8" />,
      title: "Clinical Workflows",
      description: "Streamlined encounters, SOAP notes, and clinical decision support tools."
    },
    {
      icon: <TestTube className="w-8 h-8" />,
      title: "Lab Integration",
      description: "Seamless lab ordering, result management, and critical value alerts."
    },
    {
      icon: <Pill className="w-8 h-8" />,
      title: "e-Prescribing",
      description: "Digital prescriptions with drug interaction checks and allergy warnings."
    },
    {
      icon: <BarChart3 className="w-8 h-8" />,
      title: "Analytics & Reports",
      description: "Comprehensive reporting for operations, compliance, and clinical insights."
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "HIPAA Compliant",
      description: "Enterprise-grade security with role-based access and audit trails."
    },
    {
      icon: <Smartphone className="w-8 h-8" />,
      title: "Mobile Ready",
      description: "Responsive design that works perfectly on tablets and mobile devices."
    }
  ];

  const testimonials = [
    {
      name: "Dr. Sarah Mitchell",
      role: "Chief Medical Officer",
      hospital: "Metropolitan General Hospital",
      content: "CareBridge has transformed our clinical workflows. The intuitive interface and comprehensive features have significantly improved our patient care quality.",
      avatar: "",
      rating: 5
    },
    {
      name: "James Rodriguez",
      role: "IT Director",
      hospital: "Regional Health System",
      content: "Implementation was seamless, and the support team is exceptional. Our staff adapted quickly, and we've seen a 40% improvement in efficiency.",
      avatar: "",
      rating: 5
    },
    {
      name: "Dr. Emily Chen",
      role: "Emergency Department Director",
      hospital: "City Medical Center",
      content: "The real-time alerts and mobile accessibility have been game-changers for our emergency department. Critical information is always at our fingertips.",
      avatar: "",
      rating: 5
    }
  ];

  const stats = [
    { value: "500+", label: "Healthcare Facilities", icon: <Building2 className="w-6 h-6" /> },
    { value: "50K+", label: "Healthcare Professionals", icon: <Users className="w-6 h-6" /> },
    { value: "2M+", label: "Patient Records", icon: <FileText className="w-6 h-6" /> },
    { value: "99.9%", label: "Uptime Guarantee", icon: <Activity className="w-6 h-6" /> }
  ];

  const pricingPlans = [
    {
      name: "Starter",
      price: "$199",
      period: "per month",
      description: "Perfect for small clinics and practices",
      features: [
        "Up to 5 users",
        "500 patient records",
        "Basic reporting",
        "Email support",
        "Mobile access"
      ],
      popular: false
    },
    {
      name: "Professional",
      price: "$499",
      period: "per month",
      description: "Ideal for medium-sized hospitals",
      features: [
        "Up to 50 users",
        "Unlimited patient records",
        "Advanced analytics",
        "Priority support",
        "API access",
        "Lab integrations",
        "Custom workflows"
      ],
      popular: true
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "pricing",
      description: "For large health systems",
      features: [
        "Unlimited users",
        "Multi-facility support",
        "Advanced security",
        "24/7 dedicated support",
        "Custom integrations",
        "Training & onboarding",
        "SLA guarantee"
      ],
      popular: false
    }
  ];

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Contact form submitted:', contactForm);
    // Handle form submission
    alert('Thank you for your interest! We\'ll contact you within 24 hours to schedule your demo.');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-cb-600 rounded-lg flex items-center justify-center">
                <Building2 className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-foreground">CareBridge</h1>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">Features</a>
              <a href="#testimonials" className="text-muted-foreground hover:text-foreground transition-colors">Testimonials</a>
              <a href="#pricing" className="text-muted-foreground hover:text-foreground transition-colors">Pricing</a>
              <a href="#contact" className="text-muted-foreground hover:text-foreground transition-colors">Contact</a>
              <Separator orientation="vertical" className="h-6" />
              <Button variant="ghost" onClick={onLogin}>Sign In</Button>
              <Button onClick={onRequestDemo}>Request Demo</Button>
            </div>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-border">
              <div className="flex flex-col gap-4">
                <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">Features</a>
                <a href="#testimonials" className="text-muted-foreground hover:text-foreground transition-colors">Testimonials</a>
                <a href="#pricing" className="text-muted-foreground hover:text-foreground transition-colors">Pricing</a>
                <a href="#contact" className="text-muted-foreground hover:text-foreground transition-colors">Contact</a>
                <Separator />
                <div className="flex flex-col gap-2">
                  <Button variant="ghost" onClick={onLogin} className="justify-start">Sign In</Button>
                  <Button onClick={onRequestDemo} className="justify-start">Request Demo</Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-32">
        <div className="absolute inset-0 bg-gradient-to-br from-cb-50 to-cb-100 dark:from-cb-950 dark:to-cb-900" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-8">
            <div className="space-y-4">
              <Badge variant="secondary" className="bg-cb-100 text-cb-800 border-cb-200">
                <Award className="w-3 h-3 mr-1" />
                HIPAA Compliant & Secure
              </Badge>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground">
                Modern Healthcare
                <span className="block text-cb-600">Management System</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
                Streamline your medical practice with our comprehensive Electronic Patient Records system. 
                Enhance patient care, improve efficiency, and ensure compliance with advanced healthcare technology.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" onClick={onRequestDemo} className="text-lg px-8 py-3">
                Start Free Trial
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button size="lg" variant="outline" className="text-lg px-8 py-3">
                <Play className="w-5 h-5 mr-2" />
                Watch Demo
              </Button>
            </div>

            <div className="pt-8">
              <p className="text-sm text-muted-foreground mb-4">Trusted by healthcare professionals worldwide</p>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center">
                    <div className="flex items-center justify-center gap-2 mb-2">
                      <div className="text-cb-600">{stat.icon}</div>
                      <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                    </div>
                    <div className="text-sm text-muted-foreground">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground">
              Everything you need for modern healthcare
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Comprehensive tools designed specifically for healthcare professionals to deliver exceptional patient care.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="medical-card h-full">
                <CardHeader className="text-center">
                  <div className="w-16 h-16 bg-cb-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-cb-600">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-center">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="text-3xl lg:text-4xl font-bold text-foreground">
                  Why choose CareBridge?
                </h2>
                <p className="text-xl text-muted-foreground">
                  Built by healthcare professionals, for healthcare professionals. We understand the unique challenges of modern medical practice.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Intuitive Design</h3>
                    <p className="text-muted-foreground">Clean, modern interface that requires minimal training. Your staff will be productive from day one.</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Zap className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Lightning Fast</h3>
                    <p className="text-muted-foreground">Optimized for speed with real-time updates and instant search across all patient records.</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Lock className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Enterprise Security</h3>
                    <p className="text-muted-foreground">Bank-level encryption, role-based access control, and comprehensive audit trails.</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Globe className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Cloud-Based</h3>
                    <p className="text-muted-foreground">Access your data anywhere, anytime. No servers to maintain, automatic backups included.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="bg-gradient-to-br from-cb-100 to-cb-200 rounded-2xl p-8 shadow-2xl">
                <div className="bg-white rounded-xl p-6 shadow-lg">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-cb-600 rounded-full flex items-center justify-center">
                        <Heart className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h4 className="font-semibold">Patient Dashboard</h4>
                        <p className="text-sm text-muted-foreground">Real-time overview</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-green-50 rounded-lg p-3 text-center">
                        <div className="text-2xl font-bold text-green-600">47</div>
                        <div className="text-xs text-green-600">Patients Today</div>
                      </div>
                      <div className="bg-blue-50 rounded-lg p-3 text-center">
                        <div className="text-2xl font-bold text-blue-600">12</div>
                        <div className="text-xs text-blue-600">Pending Labs</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground">
              Trusted by healthcare leaders
            </h2>
            <p className="text-xl text-muted-foreground">
              See what medical professionals are saying about CareBridge
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="medical-card h-full">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div className="flex gap-1">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 text-yellow-400 fill-current" />
                      ))}
                    </div>
                    <p className="text-muted-foreground italic">"{testimonial.content}"</p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-cb-100 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-cb-600" />
                      </div>
                      <div>
                        <div className="font-semibold text-foreground">{testimonial.name}</div>
                        <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                        <div className="text-xs text-muted-foreground">{testimonial.hospital}</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground">
              Simple, transparent pricing
            </h2>
            <p className="text-xl text-muted-foreground">
              Choose the plan that fits your healthcare facility's needs
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {pricingPlans.map((plan, index) => (
              <Card key={index} className={`medical-card relative ${plan.popular ? 'border-cb-500 shadow-lg' : ''}`}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-cb-600 text-white">Most Popular</Badge>
                  </div>
                )}
                <CardHeader className="text-center space-y-4">
                  <div>
                    <h3 className="text-xl font-bold text-foreground">{plan.name}</h3>
                    <p className="text-muted-foreground">{plan.description}</p>
                  </div>
                  <div>
                    <div className="text-4xl font-bold text-foreground">{plan.price}</div>
                    <div className="text-muted-foreground">{plan.period}</div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <ul className="space-y-3">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center gap-3">
                        <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                        <span className="text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button 
                    className="w-full" 
                    variant={plan.popular ? "default" : "outline"}
                    onClick={onRequestDemo}
                  >
                    {plan.price === "Custom" ? "Contact Sales" : "Start Free Trial"}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-4 mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-foreground">
              Get in Touch
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Ready to transform your healthcare practice? Our team is here to help you get started with CareBridge.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Information */}
            <div className="space-y-8">
              <Card className="medical-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="w-5 h-5 text-cb-600" />
                    Sales & General Inquiries
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span>sales@carebridge.com</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span>1-800-CAREBRIDGE (1-800-227-3274)</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />
                    <div>
                      <p>CareBridge Medical Systems</p>
                      <p className="text-muted-foreground">123 Healthcare Ave, Suite 500</p>
                      <p className="text-muted-foreground">Medical District, CA 90210</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="medical-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-cb-600" />
                    Technical Support
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span>support@carebridge.com</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span>1-800-SUPPORT (1-800-787-7678)</span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    <p>• 24/7 Emergency Support Available</p>
                    <p>• Average Response Time: 15 minutes</p>
                    <p>• Live Chat Support Available</p>
                  </div>
                </CardContent>
              </Card>

              <div className="bg-cb-50 dark:bg-cb-900/20 rounded-lg p-6">
                <h3 className="font-semibold text-foreground mb-4">Why Choose CareBridge?</h3>
                <ul className="space-y-2 text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                    HIPAA Compliant & SOC 2 Certified
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                    30-Day Free Trial with No Setup Fees
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                    Dedicated Implementation Support
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                    99.9% Uptime SLA Guarantee
                  </li>
                </ul>
              </div>
            </div>

            {/* Contact Form */}
            <Card className="medical-card">
              <CardHeader>
                <CardTitle>Request a Demo</CardTitle>
                <p className="text-muted-foreground">
                  Fill out the form below and we'll get back to you within 24 hours to schedule your personalized demo.
                </p>
              </CardHeader>
              <CardContent>
                <form className="space-y-6" onSubmit={handleContactSubmit}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name *</Label>
                      <Input
                        id="name"
                        value={contactForm.name}
                        onChange={(e) => setContactForm(prev => ({
                          ...prev,
                          name: e.target.value
                        }))}
                        placeholder="Dr. John Smith"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={contactForm.email}
                        onChange={(e) => setContactForm(prev => ({
                          ...prev,
                          email: e.target.value
                        }))}
                        placeholder="john.smith@hospital.com"
                        required
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="organization">Organization *</Label>
                    <Input
                      id="organization"
                      value={contactForm.organization}
                      onChange={(e) => setContactForm(prev => ({
                        ...prev,
                        organization: e.target.value
                      }))}
                      placeholder="General Hospital"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Tell us about your needs</Label>
                    <Textarea
                      id="message"
                      value={contactForm.message}
                      onChange={(e) => setContactForm(prev => ({
                        ...prev,
                        message: e.target.value
                      }))}
                      placeholder="Tell us about your current system, number of users, specific requirements..."
                      rows={4}
                    />
                  </div>

                  <Button type="submit" size="lg" className="w-full">
                    <Send className="w-4 h-4 mr-2" />
                    Request Demo
                  </Button>

                  <p className="text-sm text-muted-foreground text-center">
                    By submitting this form, you agree to our{' '}
                    <a href="#" className="text-cb-600 hover:underline">Privacy Policy</a>{' '}
                    and{' '}
                    <a href="#" className="text-cb-600 hover:underline">Terms of Service</a>.
                  </p>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-cb-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="space-y-8">
            <div className="space-y-4">
              <h2 className="text-3xl lg:text-4xl font-bold text-white">
                Ready to transform your healthcare practice?
              </h2>
              <p className="text-xl text-cb-100">
                Join thousands of healthcare professionals who trust CareBridge for their patient management needs.
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" variant="secondary" onClick={onRequestDemo} className="text-lg px-8 py-3">
                Start Your Free Trial
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button size="lg" variant="outline" onClick={onLogin} className="text-lg px-8 py-3 border-white text-white hover:bg-white hover:text-cb-600">
                Sign In to Your Account
              </Button>
            </div>

            <p className="text-sm text-cb-200">
              No credit card required • 30-day free trial • Setup support included
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-background border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-cb-600 rounded-lg flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-lg font-bold text-foreground">CareBridge</h3>
              </div>
              <p className="text-muted-foreground">
                Modern healthcare management that puts patient care first.
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="font-semibold text-foreground">Product</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Features</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Security</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Integrations</a></li>
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="font-semibold text-foreground">Support</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Help Center</a></li>
                <li><a href="#contact" className="hover:text-foreground transition-colors">Contact Us</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Status</a></li>
              </ul>
            </div>

            <div className="space-y-4">
              <h4 className="font-semibold text-foreground">Company</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-foreground transition-colors">About</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">HIPAA Compliance</a></li>
              </ul>
            </div>
          </div>

          <Separator className="my-8" />

          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-muted-foreground text-sm">
              © 2024 CareBridge Medical Systems. All rights reserved.
            </p>
            <div className="flex items-center gap-4 mt-4 md:mt-0">
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                <Shield className="w-3 h-3 mr-1" />
                HIPAA Compliant
              </Badge>
              <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                <Lock className="w-3 h-3 mr-1" />
                SOC 2 Certified
              </Badge>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}