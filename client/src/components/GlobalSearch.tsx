import { useState, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, Users, Briefcase, MessageSquare, FileText, Plus, User, Phone } from "lucide-react";
import { useLocation } from "wouter";
import { format } from "date-fns";

interface SearchResult {
  id: string;
  type: 'client' | 'project' | 'communication' | 'document';
  title: string;
  subtitle?: string;
  description?: string;
  metadata?: string;
  path: string;
}

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
  onActionSelect?: (action: string) => void;
}

const quickActions = [
  { id: 'new-client', label: 'New Client', icon: User, shortcut: 'N', action: 'create-client' },
  { id: 'new-project', label: 'New Project', icon: Briefcase, shortcut: 'P', action: 'create-project' },
  { id: 'new-communication', label: 'Log Communication', icon: MessageSquare, shortcut: 'C', action: 'create-communication' },
  { id: 'new-call', label: 'Log Phone Call', icon: Phone, shortcut: 'T', action: 'create-call' },
  { id: 'go-dashboard', label: 'Dashboard', icon: Plus, shortcut: 'D', action: 'navigate', path: '/' },
  { id: 'go-clients', label: 'Clients', icon: Users, shortcut: 'L', action: 'navigate', path: '/clients' },
  { id: 'go-projects', label: 'Projects', icon: Briefcase, shortcut: 'R', action: 'navigate', path: '/projects' },
  { id: 'go-communications', label: 'Communications', icon: MessageSquare, shortcut: 'M', action: 'navigate', path: '/communications' },
  { id: 'go-documents', label: 'Documents', icon: FileText, shortcut: 'F', action: 'navigate', path: '/documents' },
];

export function GlobalSearch({ isOpen, onClose, onActionSelect }: GlobalSearchProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [, setLocation] = useLocation();

  // Fetch search results
  const { data: searchResults = [], isLoading } = useQuery({
    queryKey: ['/api/search', searchQuery],
    queryFn: async () => {
      if (searchQuery.trim().length < 2) return [];
      
      const response = await fetch(`/api/search?q=${encodeURIComponent(searchQuery.trim())}`);
      if (!response.ok) return [];
      return response.json();
    },
    enabled: isOpen && searchQuery.trim().length >= 2,
  });

  // Combine quick actions and search results
  const allResults = searchQuery.trim().length < 2 
    ? quickActions.map(action => ({
        ...action,
        type: 'action' as const,
        title: action.label,
        subtitle: `Shortcut: ${action.shortcut}`,
      }))
    : [
        ...quickActions
          .filter(action => 
            action.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
            action.shortcut.toLowerCase() === searchQuery.toLowerCase()
          )
          .map(action => ({
            ...action,
            type: 'action' as const,
            title: action.label,
            subtitle: `Shortcut: ${action.shortcut}`,
          })),
        ...searchResults
      ];

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!isOpen) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % allResults.length);
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + allResults.length) % allResults.length);
        break;
      case 'Enter':
        e.preventDefault();
        handleResultSelect(allResults[selectedIndex]);
        break;
      case 'Escape':
        e.preventDefault();
        onClose();
        break;
    }
  }, [isOpen, selectedIndex, allResults, onClose]);

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  useEffect(() => {
    if (isOpen) {
      setSearchQuery("");
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [searchQuery]);

  const handleResultSelect = (result: any) => {
    if (result.type === 'action') {
      if (result.action === 'navigate') {
        setLocation(result.path);
        onClose();
      } else {
        onActionSelect?.(result.action);
        onClose();
      }
    } else {
      // Navigate to the result
      setLocation(result.path);
      onClose();
    }
  };

  const getResultIcon = (type: string) => {
    switch (type) {
      case 'client': return <Users className="h-4 w-4 text-blue-600" />;
      case 'project': return <Briefcase className="h-4 w-4 text-green-600" />;
      case 'communication': return <MessageSquare className="h-4 w-4 text-purple-600" />;
      case 'document': return <FileText className="h-4 w-4 text-orange-600" />;
      case 'action': return <Plus className="h-4 w-4 text-gray-600" />;
      default: return <Search className="h-4 w-4 text-gray-600" />;
    }
  };

  const getResultBadge = (type: string) => {
    const colors = {
      client: 'bg-blue-100 text-blue-800',
      project: 'bg-green-100 text-green-800',
      communication: 'bg-purple-100 text-purple-800',
      document: 'bg-orange-100 text-orange-800',
      action: 'bg-gray-100 text-gray-800',
    };

    return (
      <Badge variant="outline" className={`${colors[type as keyof typeof colors]} border-current text-xs`}>
        {type}
      </Badge>
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] p-0">
        <DialogHeader className="p-6 pb-3">
          <DialogTitle className="flex items-center gap-2">
            <Search className="h-5 w-5" />
            Search & Quick Actions
          </DialogTitle>
        </DialogHeader>
        
        <div className="px-6 pb-2">
          <Input
            placeholder="Search clients, projects, communications... or try quick shortcuts (N, P, C, T)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="border-0 shadow-none text-lg focus-visible:ring-0 px-0"
            autoFocus
          />
        </div>

        <div className="border-t max-h-96 overflow-y-auto">
          {allResults.length > 0 ? (
            <div className="py-2">
              {allResults.map((result, index) => (
                <div
                  key={result.id}
                  className={`px-6 py-3 cursor-pointer border-l-4 transition-colors ${
                    index === selectedIndex
                      ? 'bg-blue-50 border-blue-500'
                      : 'border-transparent hover:bg-gray-50'
                  }`}
                  onClick={() => handleResultSelect(result)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      {getResultIcon(result.type)}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium text-gray-900 truncate">
                            {result.title}
                          </p>
                          {getResultBadge(result.type)}
                        </div>
                        {result.subtitle && (
                          <p className="text-sm text-gray-600 truncate">
                            {result.subtitle}
                          </p>
                        )}
                        {result.description && (
                          <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                            {result.description}
                          </p>
                        )}
                      </div>
                    </div>
                    {result.metadata && (
                      <div className="text-xs text-gray-400 flex-shrink-0">
                        {result.metadata}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : searchQuery.trim().length >= 2 ? (
            <div className="py-8 text-center text-gray-500">
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
                  <span>Searching...</span>
                </div>
              ) : (
                <div>
                  <Search className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                  <p>No results found for "{searchQuery}"</p>
                </div>
              )}
            </div>
          ) : null}
        </div>

        <div className="border-t px-6 py-3 bg-gray-50">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-4">
              <span><kbd className="px-2 py-1 bg-white rounded border">↑↓</kbd> Navigate</span>
              <span><kbd className="px-2 py-1 bg-white rounded border">Enter</kbd> Select</span>
              <span><kbd className="px-2 py-1 bg-white rounded border">Esc</kbd> Close</span>
            </div>
            <div>
              <span>Tip: Use Ctrl+K to open anytime</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}