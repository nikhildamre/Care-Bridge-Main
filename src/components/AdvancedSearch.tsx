import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Calendar } from './ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Checkbox } from './ui/checkbox';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';
import { 
  Search, 
  Filter, 
  X, 
  Calendar as CalendarIcon,
  User,
  FileText,
  Pill,
  TestTube,
  Calendar as ScheduleIcon,
  CreditCard,
  Settings,
  ChevronDown,
  ChevronUp,
  Save,
  RotateCcw,
  Star,
  History,
  Zap
} from 'lucide-react';
import { toast } from "sonner@2.0.3";
import { format } from "date-fns";

interface AdvancedSearchProps {
  onSearch: (criteria: SearchCriteria) => void;
  onSaveSearch?: (name: string, criteria: SearchCriteria) => void;
  savedSearches?: SavedSearch[];
  searchCategories: SearchCategory[];
  userRole: string;
}

interface SearchCriteria {
  query: string;
  categories: string[];
  dateRange?: {
    from: Date;
    to: Date;
  };
  filters: Record<string, any>;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  includeArchived: boolean;
}

interface SearchCategory {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  fields: SearchField[];
  description: string;
}

interface SearchField {
  id: string;
  label: string;
  type: 'text' | 'select' | 'date' | 'number' | 'boolean' | 'range';
  options?: { value: string; label: string }[];
  placeholder?: string;
}

interface SavedSearch {
  id: string;
  name: string;
  criteria: SearchCriteria;
  createdAt: string;
  lastUsed?: string;
  favorite: boolean;
}

const DEFAULT_CATEGORIES: SearchCategory[] = [
  {
    id: 'patients',
    label: 'Patients',
    icon: User,
    description: 'Search patient records and demographics',
    fields: [
      { id: 'mrn', label: 'MRN', type: 'text', placeholder: 'Medical Record Number' },
      { id: 'name', label: 'Name', type: 'text', placeholder: 'First or Last Name' },
      { id: 'age_range', label: 'Age Range', type: 'range' },
      { id: 'gender', label: 'Gender', type: 'select', options: [
        { value: 'male', label: 'Male' },
        { value: 'female', label: 'Female' },
        { value: 'other', label: 'Other' }
      ]},
      { id: 'insurance', label: 'Insurance Provider', type: 'text' },
      { id: 'phone', label: 'Phone', type: 'text' },
      { id: 'email', label: 'Email', type: 'text' }
    ]
  },
  {
    id: 'appointments',
    label: 'Appointments',
    icon: ScheduleIcon,
    description: 'Search appointment schedules and history',
    fields: [
      { id: 'appointment_type', label: 'Type', type: 'select', options: [
        { value: 'consultation', label: 'Consultation' },
        { value: 'follow_up', label: 'Follow-up' },
        { value: 'emergency', label: 'Emergency' },
        { value: 'surgery', label: 'Surgery' }
      ]},
      { id: 'provider', label: 'Provider', type: 'text' },
      { id: 'status', label: 'Status', type: 'select', options: [
        { value: 'scheduled', label: 'Scheduled' },
        { value: 'completed', label: 'Completed' },
        { value: 'cancelled', label: 'Cancelled' },
        { value: 'no_show', label: 'No Show' }
      ]},
      { id: 'department', label: 'Department', type: 'select', options: [
        { value: 'cardiology', label: 'Cardiology' },
        { value: 'oncology', label: 'Oncology' },
        { value: 'orthopedics', label: 'Orthopedics' },
        { value: 'pediatrics', label: 'Pediatrics' }
      ]}
    ]
  },
  {
    id: 'medications',
    label: 'Medications',
    icon: Pill,
    description: 'Search prescriptions and medication records',
    fields: [
      { id: 'medication_name', label: 'Medication', type: 'text' },
      { id: 'prescriber', label: 'Prescriber', type: 'text' },
      { id: 'status', label: 'Status', type: 'select', options: [
        { value: 'active', label: 'Active' },
        { value: 'discontinued', label: 'Discontinued' },
        { value: 'completed', label: 'Completed' }
      ]},
      { id: 'dosage', label: 'Dosage', type: 'text' },
      { id: 'frequency', label: 'Frequency', type: 'select', options: [
        { value: 'once_daily', label: 'Once Daily' },
        { value: 'twice_daily', label: 'Twice Daily' },
        { value: 'three_times_daily', label: 'Three Times Daily' },
        { value: 'as_needed', label: 'As Needed' }
      ]}
    ]
  },
  {
    id: 'lab_results',
    label: 'Lab Results',
    icon: TestTube,
    description: 'Search laboratory tests and results',
    fields: [
      { id: 'test_name', label: 'Test Name', type: 'text' },
      { id: 'order_number', label: 'Order Number', type: 'text' },
      { id: 'status', label: 'Status', type: 'select', options: [
        { value: 'pending', label: 'Pending' },
        { value: 'in_progress', label: 'In Progress' },
        { value: 'completed', label: 'Completed' },
        { value: 'cancelled', label: 'Cancelled' }
      ]},
      { id: 'abnormal_flag', label: 'Abnormal Results Only', type: 'boolean' },
      { id: 'critical_flag', label: 'Critical Results Only', type: 'boolean' }
    ]
  }
];

export function AdvancedSearch({ 
  onSearch, 
  onSaveSearch, 
  savedSearches = [], 
  searchCategories = DEFAULT_CATEGORIES,
  userRole 
}: AdvancedSearchProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [searchCriteria, setSearchCriteria] = useState<SearchCriteria>({
    query: '',
    categories: [],
    filters: {},
    sortBy: 'relevance',
    sortOrder: 'desc',
    includeArchived: false
  });
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [saveSearchName, setSaveSearchName] = useState('');
  const [activeFilters, setActiveFilters] = useState<Record<string, boolean>>({});

  const handleSearch = () => {
    onSearch(searchCriteria);
    toast.success('Search executed');
  };

  const handleReset = () => {
    setSearchCriteria({
      query: '',
      categories: [],
      filters: {},
      sortBy: 'relevance',
      sortOrder: 'desc',
      includeArchived: false
    });
    setActiveFilters({});
    toast.info('Search filters reset');
  };

  const handleSaveSearch = () => {
    if (!saveSearchName.trim()) {
      toast.error('Please enter a name for the saved search');
      return;
    }
    
    onSaveSearch?.(saveSearchName, searchCriteria);
    setShowSaveDialog(false);
    setSaveSearchName('');
    toast.success('Search saved successfully');
  };

  const handleLoadSearch = (savedSearch: SavedSearch) => {
    setSearchCriteria(savedSearch.criteria);
    // Reconstruct active filters
    const filters: Record<string, boolean> = {};
    savedSearch.criteria.categories.forEach(cat => {
      filters[cat] = true;
    });
    setActiveFilters(filters);
    toast.success(`Loaded search: ${savedSearch.name}`);
  };

  const updateFilter = (categoryId: string, fieldId: string, value: any) => {
    setSearchCriteria(prev => ({
      ...prev,
      filters: {
        ...prev.filters,
        [`${categoryId}.${fieldId}`]: value
      }
    }));
  };

  const toggleCategory = (categoryId: string) => {
    const isActive = searchCriteria.categories.includes(categoryId);
    setSearchCriteria(prev => ({
      ...prev,
      categories: isActive 
        ? prev.categories.filter(c => c !== categoryId)
        : [...prev.categories, categoryId]
    }));
    setActiveFilters(prev => ({
      ...prev,
      [categoryId]: !isActive
    }));
  };

  const renderField = (categoryId: string, field: SearchField) => {
    const value = searchCriteria.filters[`${categoryId}.${field.id}`];

    switch (field.type) {
      case 'text':
        return (
          <Input
            placeholder={field.placeholder}
            value={value || ''}
            onChange={(e) => updateFilter(categoryId, field.id, e.target.value)}
          />
        );
      
      case 'select':
        return (
          <Select
            value={value || ''}
            onValueChange={(val) => updateFilter(categoryId, field.id, val)}
          >
            <SelectTrigger>
              <SelectValue placeholder={`Select ${field.label.toLowerCase()}`} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All</SelectItem>
              {field.options?.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      
      case 'boolean':
        return (
          <div className="flex items-center space-x-2">
            <Checkbox
              id={`${categoryId}.${field.id}`}
              checked={value || false}
              onCheckedChange={(checked) => updateFilter(categoryId, field.id, checked)}
            />
            <label htmlFor={`${categoryId}.${field.id}`} className="text-sm">
              {field.label}
            </label>
          </div>
        );
      
      case 'range':
        return (
          <div className="flex items-center space-x-2">
            <Input
              type="number"
              placeholder="Min"
              value={value?.min || ''}
              onChange={(e) => updateFilter(categoryId, field.id, { ...value, min: e.target.value })}
            />
            <span className="text-muted-foreground">to</span>
            <Input
              type="number"
              placeholder="Max"
              value={value?.max || ''}
              onChange={(e) => updateFilter(categoryId, field.id, { ...value, max: e.target.value })}
            />
          </div>
        );
      
      case 'date':
        return (
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start text-left">
                <CalendarIcon className="mr-2 h-4 w-4" />
                {value ? format(value, "PPP") : "Pick a date"}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={value}
                onSelect={(date) => updateFilter(categoryId, field.id, date)}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        );
      
      default:
        return null;
    }
  };

  const activeFilterCount = Object.values(searchCriteria.filters).filter(v => 
    v !== null && v !== undefined && v !== '' && 
    (typeof v !== 'object' || (v.min || v.max))
  ).length;

  return (
    <div className="space-y-4">
      {/* Quick Search Bar */}
      <Card className="medical-card">
        <CardContent className="pt-6">
          <div className="flex items-center space-x-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search across all records..."
                className="pl-10"
                value={searchCriteria.query}
                onChange={(e) => setSearchCriteria(prev => ({ ...prev, query: e.target.value }))}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <Button onClick={handleSearch}>
              <Search className="h-4 w-4 mr-2" />
              Search
            </Button>
            <Button
              variant="outline"
              onClick={() => setIsExpanded(!isExpanded)}
            >
              <Filter className="h-4 w-4 mr-2" />
              Advanced
              {activeFilterCount > 0 && (
                <Badge variant="destructive" className="ml-2">
                  {activeFilterCount}
                </Badge>
              )}
              {isExpanded ? (
                <ChevronUp className="h-4 w-4 ml-2" />
              ) : (
                <ChevronDown className="h-4 w-4 ml-2" />
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Saved Searches */}
      {savedSearches.length > 0 && (
        <Card className="medical-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center">
              <History className="h-4 w-4 mr-2" />
              Saved Searches
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {savedSearches.slice(0, 5).map(search => (
                <Button
                  key={search.id}
                  variant="outline"
                  size="sm"
                  onClick={() => handleLoadSearch(search)}
                  className="flex items-center space-x-1"
                >
                  {search.favorite && <Star className="h-3 w-3 text-yellow-500" />}
                  <span>{search.name}</span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Advanced Filters */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="medical-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Advanced Search Filters</CardTitle>
                  <div className="flex items-center space-x-2">
                    <Button variant="outline" size="sm" onClick={() => setShowSaveDialog(true)}>
                      <Save className="h-4 w-4 mr-2" />
                      Save
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleReset}>
                      <RotateCcw className="h-4 w-4 mr-2" />
                      Reset
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Date Range Filter */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Date Range</label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left">
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {searchCriteria.dateRange?.from ? (
                          searchCriteria.dateRange.to ? (
                            <>
                              {format(searchCriteria.dateRange.from, "LLL dd, y")} -{" "}
                              {format(searchCriteria.dateRange.to, "LLL dd, y")}
                            </>
                          ) : (
                            format(searchCriteria.dateRange.from, "LLL dd, y")
                          )
                        ) : (
                          "Select date range"
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        initialFocus
                        mode="range"
                        defaultMonth={searchCriteria.dateRange?.from}
                        selected={{
                          from: searchCriteria.dateRange?.from,
                          to: searchCriteria.dateRange?.to
                        }}
                        onSelect={(range) => setSearchCriteria(prev => ({ 
                          ...prev, 
                          dateRange: range 
                        }))}
                        numberOfMonths={2}
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <Separator />

                {/* Category Filters */}
                <div>
                  <label className="text-sm font-medium mb-3 block">Search Categories</label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {searchCategories.map(category => {
                      const Icon = category.icon;
                      const isActive = activeFilters[category.id];
                      
                      return (
                        <div key={category.id} className="space-y-3">
                          <div
                            className={`flex items-center space-x-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                              isActive ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50'
                            }`}
                            onClick={() => toggleCategory(category.id)}
                          >
                            <Icon className={`h-5 w-5 ${isActive ? 'text-primary' : 'text-muted-foreground'}`} />
                            <div className="flex-1">
                              <h4 className="font-medium">{category.label}</h4>
                              <p className="text-xs text-muted-foreground">{category.description}</p>
                            </div>
                            <Checkbox checked={isActive} readOnly />
                          </div>

                          <AnimatePresence>
                            {isActive && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="pl-4 space-y-3"
                              >
                                {category.fields.map(field => (
                                  <div key={field.id}>
                                    <label className="text-sm font-medium mb-1 block">
                                      {field.label}
                                    </label>
                                    {renderField(category.id, field)}
                                  </div>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <Separator />

                {/* Sort Options */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Sort By</label>
                    <Select
                      value={searchCriteria.sortBy}
                      onValueChange={(value) => setSearchCriteria(prev => ({ ...prev, sortBy: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="relevance">Relevance</SelectItem>
                        <SelectItem value="date">Date</SelectItem>
                        <SelectItem value="name">Name</SelectItem>
                        <SelectItem value="status">Status</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Order</label>
                    <Select
                      value={searchCriteria.sortOrder}
                      onValueChange={(value: 'asc' | 'desc') => setSearchCriteria(prev => ({ ...prev, sortOrder: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="desc">Descending</SelectItem>
                        <SelectItem value="asc">Ascending</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-end">
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="includeArchived"
                        checked={searchCriteria.includeArchived}
                        onCheckedChange={(checked) => setSearchCriteria(prev => ({ 
                          ...prev, 
                          includeArchived: checked as boolean 
                        }))}
                      />
                      <label htmlFor="includeArchived" className="text-sm">
                        Include archived records
                      </label>
                    </div>
                  </div>
                </div>

                {/* Search Actions */}
                <div className="flex items-center space-x-2 pt-4">
                  <Button onClick={handleSearch} className="flex-1">
                    <Zap className="h-4 w-4 mr-2" />
                    Execute Search
                  </Button>
                  <Button variant="outline" onClick={handleReset}>
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Reset All
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Save Search Dialog */}
      {showSaveDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle>Save Search</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Search Name</label>
                <Input
                  placeholder="Enter a name for this search"
                  value={saveSearchName}
                  onChange={(e) => setSaveSearchName(e.target.value)}
                />
              </div>
              <div className="flex items-center justify-end space-x-2">
                <Button variant="outline" onClick={() => setShowSaveDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSaveSearch}>
                  Save Search
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}