import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Progress } from '../ui/progress';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { ScrollArea } from '../ui/scroll-area';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Input } from '../ui/input';
import { 
  Dna,
  Search,
  Filter,
  Download,
  AlertTriangle,
  Info,
  Zap,
  Target,
  Pill,
  BookOpen,
  BarChart3,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronRight,
  FileText,
  Shield,
  Activity
} from 'lucide-react';

interface GeneticVariant {
  id: string;
  chromosome: string;
  position: number;
  referenceAllele: string;
  alternateAllele: string;
  variantType: 'snp' | 'cnv' | 'indel' | 'structural' | 'pharmacogenomic';
  geneSymbol: string;
  geneId: string;
  transcriptId: string;
  proteinChange: string;
  cdnaChange: string;
  rsId: string;
  clinicalSignificance: 'pathogenic' | 'likely_pathogenic' | 'uncertain' | 'likely_benign' | 'benign';
  populationFrequency: number;
  qualityScore: number;
  readDepth: number;
  alleleFrequency: number;
  genotype: string;
  inheritancePattern: string;
  diseaseAssociations: string[];
  drugInteractions: string[];
}

interface PharmacogenomicProfile {
  id: string;
  gene: string;
  diplotype: string;
  phenotype: string;
  activityScore: number;
  medicationsAffected: string[];
  dosingRecommendations: any;
  contraindications: string[];
  warnings: string[];
  evidenceLevel: string;
  guidelinesSource: string;
}

interface GeneticTest {
  id: string;
  testType: string;
  testName: string;
  indication: string;
  genesOfInterest: string[];
  laboratory: string;
  status: 'ordered' | 'collected' | 'processing' | 'completed' | 'reported';
  completionDate?: string;
  priority: string;
}

interface GenomicsViewerProps {
  patientId: string;
  onNavigate?: (view: string, data?: any) => void;
}

export const GenomicsViewer: React.FC<GenomicsViewerProps> = ({
  patientId,
  onNavigate
}) => {
  const [activeTab, setActiveTab] = useState('variants');
  const [variants, setVariants] = useState<GeneticVariant[]>([]);
  const [pharmacogenomics, setPharmacogenomics] = useState<PharmacogenomicProfile[]>([]);
  const [geneticTests, setGeneticTests] = useState<GeneticTest[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSignificance, setSelectedSignificance] = useState<string>('all');
  const [selectedChromosome, setSelectedChromosome] = useState<string>('all');
  const [expandedVariant, setExpandedVariant] = useState<string | null>(null);
  const [showOnlySignificant, setShowOnlySignificant] = useState(false);

  useEffect(() => {
    loadGenomicsData();
  }, [patientId]);

  const loadGenomicsData = async () => {
    setLoading(true);
    try {
      // Simulated data loading
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      setVariants([
        {
          id: '1',
          chromosome: '7',
          position: 117559590,
          referenceAllele: 'G',
          alternateAllele: 'A',
          variantType: 'snp',
          geneSymbol: 'CFTR',
          geneId: 'HGNC:1884',
          transcriptId: 'NM_000492.3',
          proteinChange: 'p.Gly551Asp',
          cdnaChange: 'c.1652G>A',
          rsId: 'rs75527207',
          clinicalSignificance: 'pathogenic',
          populationFrequency: 0.000016,
          qualityScore: 98,
          readDepth: 45,
          alleleFrequency: 0.5,
          genotype: '0/1',
          inheritancePattern: 'autosomal recessive',
          diseaseAssociations: ['Cystic Fibrosis'],
          drugInteractions: ['Ivacaftor']
        },
        {
          id: '2',
          chromosome: '19',
          position: 15288106,
          referenceAllele: 'C',
          alternateAllele: 'T',
          variantType: 'pharmacogenomic',
          geneSymbol: 'CYP2D6',
          geneId: 'HGNC:2625',
          transcriptId: 'NM_000106.5',
          proteinChange: 'p.Pro34Ser',
          cdnaChange: 'c.100C>T',
          rsId: 'rs3892097',
          clinicalSignificance: 'uncertain',
          populationFrequency: 0.24,
          qualityScore: 95,
          readDepth: 52,
          alleleFrequency: 1.0,
          genotype: '1/1',
          inheritancePattern: 'autosomal codominant',
          diseaseAssociations: [],
          drugInteractions: ['Codeine', 'Tramadol', 'Metoprolol', 'Fluoxetine']
        },
        {
          id: '3',
          chromosome: '13',
          position: 32936646,
          referenceAllele: 'G',
          alternateAllele: 'A',
          variantType: 'snp',
          geneSymbol: 'BRCA2',
          geneId: 'HGNC:1101',
          transcriptId: 'NM_000059.3',
          proteinChange: 'p.Val2728Ile',
          cdnaChange: 'c.8182G>A',
          rsId: 'rs144848',
          clinicalSignificance: 'likely_benign',
          populationFrequency: 0.12,
          qualityScore: 92,
          readDepth: 38,
          alleleFrequency: 0.5,
          genotype: '0/1',
          inheritancePattern: 'autosomal dominant',
          diseaseAssociations: ['Breast Cancer', 'Ovarian Cancer'],
          drugInteractions: []
        }
      ]);

      setPharmacogenomics([
        {
          id: '1',
          gene: 'CYP2D6',
          diplotype: '*1/*4',
          phenotype: 'Intermediate Metabolizer',
          activityScore: 1.0,
          medicationsAffected: ['Codeine', 'Tramadol', 'Metoprolol', 'Fluoxetine', 'Risperidone'],
          dosingRecommendations: {
            codeine: 'Avoid use. Consider alternative analgesic.',
            tramadol: 'Reduce dose by 50%. Monitor for efficacy.',
            metoprolol: 'Consider 75% of standard dose.',
            fluoxetine: 'Standard dose acceptable.'
          },
          contraindications: ['Codeine for pain management'],
          warnings: ['Reduced analgesic efficacy with codeine', 'Monitor for lack of efficacy'],
          evidenceLevel: 'Grade A',
          guidelinesSource: 'CPIC'
        },
        {
          id: '2',
          gene: 'SLCO1B1',
          diplotype: '*1A/*15',
          phenotype: 'Decreased Function',
          activityScore: 0.5,
          medicationsAffected: ['Simvastatin', 'Atorvastatin', 'Rosuvastatin'],
          dosingRecommendations: {
            simvastatin: 'Consider 40mg lower doses or alternative statin.',
            atorvastatin: 'Standard dose acceptable.',
            rosuvastatin: 'Standard dose acceptable.'
          },
          contraindications: [],
          warnings: ['Increased risk of simvastatin-induced myopathy'],
          evidenceLevel: 'Grade A',
          guidelinesSource: 'CPIC'
        }
      ]);

      setGeneticTests([
        {
          id: '1',
          testType: 'exome',
          testName: 'Whole Exome Sequencing',
          indication: 'Suspected genetic disorder',
          genesOfInterest: ['CFTR', 'BRCA1', 'BRCA2', 'TP53'],
          laboratory: 'Genomics Laboratory Inc.',
          status: 'completed',
          completionDate: '2024-01-15',
          priority: 'routine'
        },
        {
          id: '2',
          testType: 'pharmacogenomic',
          testName: 'Comprehensive Pharmacogenomic Panel',
          indication: 'Medication optimization',
          genesOfInterest: ['CYP2D6', 'CYP2C19', 'SLCO1B1', 'DPYD'],
          laboratory: 'PharmaGx Lab',
          status: 'completed',
          completionDate: '2024-01-20',
          priority: 'routine'
        }
      ]);
    } catch (error) {
      console.error('Error loading genomics data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSignificanceColor = (significance: string) => {
    switch (significance) {
      case 'pathogenic': return 'text-red-600 bg-red-50 border-red-200';
      case 'likely_pathogenic': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'uncertain': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'likely_benign': return 'text-green-600 bg-green-50 border-green-200';
      case 'benign': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getVariantTypeIcon = (type: string) => {
    switch (type) {
      case 'pharmacogenomic': return <Pill className="h-4 w-4" />;
      case 'snp': return <Target className="h-4 w-4" />;
      default: return <Dna className="h-4 w-4" />;
    }
  };

  const filteredVariants = variants.filter(variant => {
    const matchesSearch = !searchTerm || 
      variant.geneSymbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
      variant.proteinChange.toLowerCase().includes(searchTerm.toLowerCase()) ||
      variant.rsId.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesSignificance = selectedSignificance === 'all' || 
      variant.clinicalSignificance === selectedSignificance;
    
    const matchesChromosome = selectedChromosome === 'all' || 
      variant.chromosome === selectedChromosome;
    
    const isSignificant = showOnlySignificant ? 
      ['pathogenic', 'likely_pathogenic'].includes(variant.clinicalSignificance) : true;
    
    return matchesSearch && matchesSignificance && matchesChromosome && isSignificant;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Dna className="h-8 w-8 text-cb-600" />
        </motion.div>
        <span className="ml-3">Loading genomics data...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="flex items-center gap-2">
            <Dna className="h-6 w-6 text-cb-600" />
            Genomics & Precision Medicine
          </h2>
          <p className="text-muted-foreground">
            Genetic variants, pharmacogenomics, and personalized medicine insights
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate?.('order-genetic-test')}
          >
            <FileText className="h-4 w-4 mr-2" />
            Order Test
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => console.log('Export genomics data')}
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Genomics Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pathogenic</p>
                <p className="font-semibold">
                  {variants.filter(v => v.clinicalSignificance === 'pathogenic').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Pill className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Drug Interactions</p>
                <p className="font-semibold">
                  {variants.reduce((sum, v) => sum + v.drugInteractions.length, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Target className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Variants</p>
                <p className="font-semibold">{variants.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Dna className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">PGx Profiles</p>
                <p className="font-semibold">{pharmacogenomics.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="variants">Genetic Variants</TabsTrigger>
          <TabsTrigger value="pharmacogenomics">Pharmacogenomics</TabsTrigger>
          <TabsTrigger value="tests">Genetic Tests</TabsTrigger>
          <TabsTrigger value="insights">Clinical Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="variants" className="space-y-6">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Filter Variants
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Search</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Gene, protein change, or rs ID..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">Clinical Significance</label>
                  <Select value={selectedSignificance} onValueChange={setSelectedSignificance}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="pathogenic">Pathogenic</SelectItem>
                      <SelectItem value="likely_pathogenic">Likely Pathogenic</SelectItem>
                      <SelectItem value="uncertain">Uncertain</SelectItem>
                      <SelectItem value="likely_benign">Likely Benign</SelectItem>
                      <SelectItem value="benign">Benign</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">Chromosome</label>
                  <Select value={selectedChromosome} onValueChange={setSelectedChromosome}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      {Array.from({length: 22}, (_, i) => i + 1).map(chr => (
                        <SelectItem key={chr} value={chr.toString()}>{chr}</SelectItem>
                      ))}
                      <SelectItem value="X">X</SelectItem>
                      <SelectItem value="Y">Y</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex items-end">
                  <Button
                    variant={showOnlySignificant ? "default" : "outline"}
                    onClick={() => setShowOnlySignificant(!showOnlySignificant)}
                    className="w-full"
                  >
                    {showOnlySignificant ? <Eye className="h-4 w-4 mr-2" /> : <EyeOff className="h-4 w-4 mr-2" />}
                    Significant Only
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Variants List */}
          <Card>
            <CardHeader>
              <CardTitle>Genetic Variants ({filteredVariants.length})</CardTitle>
              <CardDescription>
                Identified genetic variants and their clinical significance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-96">
                <div className="space-y-3">
                  {filteredVariants.map((variant) => (
                    <motion.div
                      key={variant.id}
                      className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                        expandedVariant === variant.id ? 'ring-2 ring-cb-500' : ''
                      }`}
                      onClick={() => setExpandedVariant(
                        expandedVariant === variant.id ? null : variant.id
                      )}
                      whileHover={{ scale: 1.01 }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {getVariantTypeIcon(variant.variantType)}
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{variant.geneSymbol}</span>
                              <Badge
                                className={`text-xs ${getSignificanceColor(variant.clinicalSignificance)}`}
                              >
                                {variant.clinicalSignificance.replace('_', ' ')}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {variant.proteinChange} • Chr{variant.chromosome}:{variant.position}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            Quality: {variant.qualityScore}
                          </Badge>
                          {expandedVariant === variant.id ? 
                            <ChevronDown className="h-4 w-4" /> : 
                            <ChevronRight className="h-4 w-4" />
                          }
                        </div>
                      </div>

                      <AnimatePresence>
                        {expandedVariant === variant.id && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="mt-4 pt-4 border-t space-y-3"
                          >
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <span className="font-medium">cDNA Change:</span>
                                <p className="text-muted-foreground">{variant.cdnaChange}</p>
                              </div>
                              <div>
                                <span className="font-medium">Genotype:</span>
                                <p className="text-muted-foreground">{variant.genotype}</p>
                              </div>
                              <div>
                                <span className="font-medium">Population Frequency:</span>
                                <p className="text-muted-foreground">{(variant.populationFrequency * 100).toFixed(4)}%</p>
                              </div>
                              <div>
                                <span className="font-medium">Read Depth:</span>
                                <p className="text-muted-foreground">{variant.readDepth}x</p>
                              </div>
                            </div>

                            {variant.diseaseAssociations.length > 0 && (
                              <div>
                                <span className="font-medium block mb-2">Disease Associations:</span>
                                <div className="flex flex-wrap gap-1">
                                  {variant.diseaseAssociations.map((disease, index) => (
                                    <Badge key={index} variant="outline" className="text-xs">
                                      {disease}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}

                            {variant.drugInteractions.length > 0 && (
                              <div>
                                <span className="font-medium block mb-2">Drug Interactions:</span>
                                <div className="flex flex-wrap gap-1">
                                  {variant.drugInteractions.map((drug, index) => (
                                    <Badge key={index} variant="secondary" className="text-xs">
                                      <Pill className="h-3 w-3 mr-1" />
                                      {drug}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  ))}

                  {filteredVariants.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Dna className="h-12 w-12 mx-auto mb-3 opacity-50" />
                      <p>No variants found matching your criteria</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pharmacogenomics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {pharmacogenomics.map((profile) => (
              <Card key={profile.id}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Pill className="h-5 w-5" />
                    {profile.gene}
                  </CardTitle>
                  <CardDescription>
                    {profile.diplotype} • {profile.phenotype}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Activity Score</span>
                    <span className="font-semibold">{profile.activityScore}</span>
                  </div>
                  
                  <div>
                    <span className="text-sm font-medium block mb-2">Affected Medications</span>
                    <div className="flex flex-wrap gap-1">
                      {profile.medicationsAffected.map((med, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {med}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  {profile.contraindications.length > 0 && (
                    <Alert>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertTitle>Contraindications</AlertTitle>
                      <AlertDescription>
                        <ul className="list-disc list-inside text-sm">
                          {profile.contraindications.map((contraindication, index) => (
                            <li key={index}>{contraindication}</li>
                          ))}
                        </ul>
                      </AlertDescription>
                    </Alert>
                  )}
                  
                  {profile.warnings.length > 0 && (
                    <Alert>
                      <Info className="h-4 w-4" />
                      <AlertTitle>Clinical Warnings</AlertTitle>
                      <AlertDescription>
                        <ul className="list-disc list-inside text-sm">
                          {profile.warnings.map((warning, index) => (
                            <li key={index}>{warning}</li>
                          ))}
                        </ul>
                      </AlertDescription>
                    </Alert>
                  )}
                  
                  <div className="flex items-center justify-between text-sm">
                    <span>Evidence Level: {profile.evidenceLevel}</span>
                    <span>Source: {profile.guidelinesSource}</span>
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onNavigate?.('drug-recommendations', profile)}
                    className="w-full"
                  >
                    <BookOpen className="h-4 w-4 mr-2" />
                    View Dosing Guidelines
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="tests" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Genetic Testing History</CardTitle>
              <CardDescription>
                Completed and ongoing genetic tests
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {geneticTests.map((test) => (
                  <div key={test.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-medium">{test.testName}</h4>
                        <p className="text-sm text-muted-foreground">{test.laboratory}</p>
                      </div>
                      <Badge 
                        variant={test.status === 'completed' ? 'default' : 'secondary'}
                      >
                        {test.status}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                      <div>
                        <span className="font-medium">Test Type:</span>
                        <p className="text-muted-foreground capitalize">{test.testType}</p>
                      </div>
                      <div>
                        <span className="font-medium">Priority:</span>
                        <p className="text-muted-foreground capitalize">{test.priority}</p>
                      </div>
                      <div>
                        <span className="font-medium">Indication:</span>
                        <p className="text-muted-foreground">{test.indication}</p>
                      </div>
                      {test.completionDate && (
                        <div>
                          <span className="font-medium">Completed:</span>
                          <p className="text-muted-foreground">{test.completionDate}</p>
                        </div>
                      )}
                    </div>
                    
                    <div>
                      <span className="text-sm font-medium block mb-2">Genes of Interest:</span>
                      <div className="flex flex-wrap gap-1">
                        {test.genesOfInterest.map((gene, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {gene}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Risk Assessment
                </CardTitle>
                <CardDescription>
                  Genetic risk factors for disease predisposition
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <h5 className="font-medium text-red-900 mb-1">High Risk</h5>
                    <p className="text-sm text-red-700">
                      CFTR variant associated with cystic fibrosis carrier status
                    </p>
                  </div>
                  <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <h5 className="font-medium text-yellow-900 mb-1">Moderate Risk</h5>
                    <p className="text-sm text-yellow-700">
                      BRCA2 variant requires monitoring but likely benign
                    </p>
                  </div>
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <h5 className="font-medium text-green-900 mb-1">Low Risk</h5>
                    <p className="text-sm text-green-700">
                      No significant pathogenic variants detected
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Clinical Recommendations
                </CardTitle>
                <CardDescription>
                  Actionable insights based on genetic profile
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-3 border rounded-lg">
                    <h5 className="font-medium mb-1">Family Screening</h5>
                    <p className="text-sm text-muted-foreground">
                      Consider family screening for CFTR variants
                    </p>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <h5 className="font-medium mb-1">Drug Monitoring</h5>
                    <p className="text-sm text-muted-foreground">
                      Enhanced monitoring for CYP2D6 substrate medications
                    </p>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <h5 className="font-medium mb-1">Lifestyle Factors</h5>
                    <p className="text-sm text-muted-foreground">
                      Standard lifestyle recommendations apply
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};