import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Separator } from "../ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../ui/dialog";
import { 
  FileText, 
  Plus, 
  Search, 
  Calendar, 
  User, 
  Clock,
  Edit3,
  Eye
} from "lucide-react";
import { toast } from "sonner@2.0.3";

interface NursingNote {
  id: string;
  patient_id: string;
  patient_name: string;
  nurse_id: string;
  nurse_name: string;
  note_type: 'general' | 'assessment' | 'intervention' | 'evaluation' | 'shift_handoff';
  content: string;
  assessment?: string;
  interventions?: string;
  evaluation?: string;
  created_at: string;
}

interface NursingNotesProps {
  user: any;
  systemStatus?: any;
}

export function NursingNotes({ user, systemStatus }: NursingNotesProps) {
  const [notes, setNotes] = useState<NursingNote[]>([]);
  const [selectedNote, setSelectedNote] = useState<NursingNote | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('today');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);

  // New note form state
  const [newNote, setNewNote] = useState({
    patient_name: '',
    note_type: 'general' as const,
    content: '',
    assessment: '',
    interventions: '',
    evaluation: ''
  });

  // Fetch nursing notes
  const fetchNotes = async () => {
    try {
      setIsLoading(true);
      
      // In demo mode, use mock data
      if (systemStatus?.mode === 'demo') {
        const mockNotes: NursingNote[] = [
          {
            id: 'N001',
            patient_id: 'P001',
            patient_name: 'John Smith',
            nurse_id: user.id || 'N1',
            nurse_name: user.first_name || 'Sarah Johnson',
            note_type: 'assessment',
            content: 'Patient appears comfortable and alert. Vital signs stable. No acute distress noted.',
            assessment: 'Patient is recovering well from surgery. Pain controlled with current medication regimen.',
            interventions: 'Continued pain medication as ordered. Assisted with ambulation. Patient education provided.',
            evaluation: 'Patient responded well to interventions. Pain level decreased from 6/10 to 3/10.',
            created_at: new Date().toISOString()
          },
          {
            id: 'N002',
            patient_id: 'P002',
            patient_name: 'Maria Garcia',
            nurse_id: user.id || 'N1',
            nurse_name: user.first_name || 'Sarah Johnson',
            note_type: 'intervention',
            content: 'Wound dressing changed per protocol. Wound appears clean with minimal drainage.',
            interventions: 'Applied new sterile dressing. Educated patient on wound care. Prescribed antibiotics administered.',
            created_at: new Date(Date.now() - 2 * 60 * 60000).toISOString()
          },
          {
            id: 'N003',
            patient_id: 'P003',
            patient_name: 'David Wilson',
            nurse_id: user.id || 'N1',
            nurse_name: user.first_name || 'Sarah Johnson',
            note_type: 'general',
            content: 'Patient expressing anxiety about upcoming procedure. Provided emotional support and answered questions.',
            created_at: new Date(Date.now() - 4 * 60 * 60000).toISOString()
          },
          {
            id: 'N004',
            patient_id: 'P001',
            patient_name: 'John Smith',
            nurse_id: 'N2',
            nurse_name: 'Emily Rodriguez',
            note_type: 'shift_handoff',
            content: 'Day shift report: Patient had restful night. Took all medications without issues. Family visited in evening.',
            created_at: new Date(Date.now() - 8 * 60 * 60000).toISOString()
          }
        ];
        setNotes(mockNotes);
      }
    } catch (error) {
      console.error('Error fetching nursing notes:', error);
      toast.error('Failed to fetch nursing notes');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotes();
  }, []);

  const handleCreateNote = async () => {
    try {
      setIsLoading(true);

      // In demo mode, simulate creation
      if (systemStatus?.mode === 'demo') {
        const noteData: NursingNote = {
          id: `N${Date.now()}`,
          patient_id: `P${Date.now()}`,
          patient_name: newNote.patient_name,
          nurse_id: user.id || 'N1',
          nurse_name: user.first_name || 'Nurse',
          note_type: newNote.note_type,
          content: newNote.content,
          assessment: newNote.assessment || undefined,
          interventions: newNote.interventions || undefined,
          evaluation: newNote.evaluation || undefined,
          created_at: new Date().toISOString()
        };

        setNotes(prev => [noteData, ...prev]);
        
        toast.success('Nursing note created successfully');
        setShowCreateModal(false);
        setNewNote({
          patient_name: '',
          note_type: 'general',
          content: '',
          assessment: '',
          interventions: '',
          evaluation: ''
        });
      }
    } catch (error) {
      console.error('Error creating nursing note:', error);
      toast.error('Failed to create nursing note');
    } finally {
      setIsLoading(false);
    }
  };

  const getFilteredNotes = () => {
    let filtered = notes;

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(note => 
        note.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.nurse_name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by type
    if (typeFilter !== 'all') {
      filtered = filtered.filter(note => note.note_type === typeFilter);
    }

    // Filter by date
    if (dateFilter !== 'all') {
      const now = new Date();
      const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
      const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

      filtered = filtered.filter(note => {
        const noteDate = new Date(note.created_at);
        switch (dateFilter) {
          case 'today':
            return noteDate >= today;
          case 'yesterday':
            return noteDate >= yesterday && noteDate < today;
          case 'week':
            return noteDate >= weekAgo;
          default:
            return true;
        }
      });
    }

    return filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  };

  const getNoteTypeColor = (type: string) => {
    switch (type) {
      case 'assessment': return 'status-routine';
      case 'intervention': return 'status-urgent';
      case 'evaluation': return 'status-completed';
      case 'shift_handoff': return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-300';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffHours < 1) {
      const diffMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
      return `${diffMinutes} minutes ago`;
    } else if (diffHours < 24) {
      return `${diffHours} hours ago`;
    } else {
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    }
  };

  const filteredNotes = getFilteredNotes();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2>Nursing Notes</h2>
          <p className="text-muted-foreground">
            Document patient care and nursing observations
          </p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Add Note
        </Button>
      </div>

      {/* Filters */}
      <Card className="medical-card">
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search notes, patients, or nurses..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="general">General</SelectItem>
                  <SelectItem value="assessment">Assessment</SelectItem>
                  <SelectItem value="intervention">Intervention</SelectItem>
                  <SelectItem value="evaluation">Evaluation</SelectItem>
                  <SelectItem value="shift_handoff">Shift Handoff</SelectItem>
                </SelectContent>
              </Select>
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="yesterday">Yesterday</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notes List */}
      <div className="grid gap-4">
        <AnimatePresence>
          {filteredNotes.map((note, index) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="medical-card hover:shadow-md transition-shadow cursor-pointer"
                    onClick={() => {
                      setSelectedNote(note);
                      setShowViewModal(true);
                    }}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-muted rounded-lg">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div>
                        <h3>{note.patient_name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className={getNoteTypeColor(note.note_type)}>
                            {note.note_type.replace('_', ' ')}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            by {note.nurse_name}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">{formatDate(note.created_at)}</p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedNote(note);
                          setShowViewModal(true);
                        }}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <p className="text-sm line-clamp-3">{note.content}</p>

                  {(note.assessment || note.interventions || note.evaluation) && (
                    <div className="mt-3 pt-3 border-t border-border">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                        {note.assessment && (
                          <div>
                            <span className="text-muted-foreground">Assessment: </span>
                            <span className="line-clamp-1">{note.assessment}</span>
                          </div>
                        )}
                        {note.interventions && (
                          <div>
                            <span className="text-muted-foreground">Interventions: </span>
                            <span className="line-clamp-1">{note.interventions}</span>
                          </div>
                        )}
                        {note.evaluation && (
                          <div>
                            <span className="text-muted-foreground">Evaluation: </span>
                            <span className="line-clamp-1">{note.evaluation}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Create Note Modal */}
      <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" aria-describedby="create-note-description">
          <DialogHeader>
            <DialogTitle>Create Nursing Note</DialogTitle>
            <DialogDescription id="create-note-description">
              Document patient care and nursing observations
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="patient-name">Patient Name *</Label>
                <Input
                  id="patient-name"
                  value={newNote.patient_name}
                  onChange={(e) => setNewNote(prev => ({ ...prev, patient_name: e.target.value }))}
                  placeholder="Enter patient name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="note-type">Note Type *</Label>
                <Select 
                  value={newNote.note_type} 
                  onValueChange={(value: any) => setNewNote(prev => ({ ...prev, note_type: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General Note</SelectItem>
                    <SelectItem value="assessment">Assessment</SelectItem>
                    <SelectItem value="intervention">Intervention</SelectItem>
                    <SelectItem value="evaluation">Evaluation</SelectItem>
                    <SelectItem value="shift_handoff">Shift Handoff</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Note Content *</Label>
              <Textarea
                id="content"
                value={newNote.content}
                onChange={(e) => setNewNote(prev => ({ ...prev, content: e.target.value }))}
                placeholder="Enter nursing note content..."
                rows={4}
              />
            </div>

            {newNote.note_type === 'assessment' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="assessment">Assessment Details</Label>
                  <Textarea
                    id="assessment"
                    value={newNote.assessment}
                    onChange={(e) => setNewNote(prev => ({ ...prev, assessment: e.target.value }))}
                    placeholder="Patient assessment findings..."
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="interventions">Nursing Interventions</Label>
                  <Textarea
                    id="interventions"
                    value={newNote.interventions}
                    onChange={(e) => setNewNote(prev => ({ ...prev, interventions: e.target.value }))}
                    placeholder="Interventions provided..."
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="evaluation">Evaluation/Outcomes</Label>
                  <Textarea
                    id="evaluation"
                    value={newNote.evaluation}
                    onChange={(e) => setNewNote(prev => ({ ...prev, evaluation: e.target.value }))}
                    placeholder="Patient response and outcomes..."
                    rows={3}
                  />
                </div>
              </div>
            )}

            <Separator />

            <div className="flex gap-3">
              <Button
                onClick={handleCreateNote}
                disabled={isLoading || !newNote.patient_name || !newNote.content}
                className="flex-1"
              >
                {isLoading ? 'Creating...' : 'Create Note'}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowCreateModal(false);
                  setNewNote({
                    patient_name: '',
                    note_type: 'general',
                    content: '',
                    assessment: '',
                    interventions: '',
                    evaluation: ''
                  });
                }}
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Note Modal */}
      <Dialog open={showViewModal} onOpenChange={setShowViewModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" aria-describedby="view-note-description">
          <DialogHeader>
            <DialogTitle>Nursing Note Details</DialogTitle>
            <DialogDescription id="view-note-description">
              View detailed nursing note information
            </DialogDescription>
          </DialogHeader>
          
          {selectedNote && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Patient</p>
                  <p>{selectedNote.patient_name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Note Type</p>
                  <Badge variant="outline" className={getNoteTypeColor(selectedNote.note_type)}>
                    {selectedNote.note_type.replace('_', ' ')}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Nurse</p>
                  <p>{selectedNote.nurse_name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Date & Time</p>
                  <p>{formatDate(selectedNote.created_at)}</p>
                </div>
              </div>

              <Separator />

              <div>
                <p className="text-sm text-muted-foreground mb-2">Note Content</p>
                <p className="whitespace-pre-wrap">{selectedNote.content}</p>
              </div>

              {(selectedNote.assessment || selectedNote.interventions || selectedNote.evaluation) && (
                <>
                  <Separator />
                  <div className="space-y-4">
                    {selectedNote.assessment && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Assessment</p>
                        <p className="whitespace-pre-wrap">{selectedNote.assessment}</p>
                      </div>
                    )}
                    {selectedNote.interventions && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Interventions</p>
                        <p className="whitespace-pre-wrap">{selectedNote.interventions}</p>
                      </div>
                    )}
                    {selectedNote.evaluation && (
                      <div>
                        <p className="text-sm text-muted-foreground mb-2">Evaluation</p>
                        <p className="whitespace-pre-wrap">{selectedNote.evaluation}</p>
                      </div>
                    )}
                  </div>
                </>
              )}

              <div className="flex justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowViewModal(false);
                    setSelectedNote(null);
                  }}
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Empty State */}
      {filteredNotes.length === 0 && !isLoading && (
        <Card className="medical-card">
          <CardContent className="p-8 text-center">
            <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3>No nursing notes found</h3>
            <p className="text-muted-foreground">
              {searchQuery || typeFilter !== 'all' || dateFilter !== 'all'
                ? 'Try adjusting your filters' 
                : 'Create your first nursing note to get started'}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}