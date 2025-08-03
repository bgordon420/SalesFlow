import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Building2, FolderOpen, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Client, ProjectWithClient } from "@shared/schema";
import { useLocation } from "wouter";

interface SearchResult {
  id: string;
  title: string;
  subtitle: string;
  type: "client" | "project";
  category?: string;
  status?: string;
  route: string;
}

interface GlobalSearchProps {
  placeholder?: string;
  className?: string;
}

export function GlobalSearch({ placeholder = "Search clients and projects...", className = "" }: GlobalSearchProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [, setLocation] = useLocation();
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: clients = [] } = useQuery<Client[]>({
    queryKey: ["/api/clients"],
  });

  const { data: projects = [] } = useQuery<ProjectWithClient[]>({
    queryKey: ["/api/projects"],
  });

  // Generate search results
  const searchResults: SearchResult[] = query.length >= 2 ? [
    ...clients
      .filter(client => 
        client.name.toLowerCase().includes(query.toLowerCase()) ||
        client.contactPerson?.toLowerCase().includes(query.toLowerCase()) ||
        client.email?.toLowerCase().includes(query.toLowerCase())
      )
      .map(client => ({
        id: client.id,
        title: client.name,
        subtitle: client.contactPerson || client.email || "No contact info",
        type: "client" as const,
        category: client.category,
        route: `/clients/${client.id}`
      })),
    ...projects
      .filter(project => 
        project.name.toLowerCase().includes(query.toLowerCase()) ||
        project.client.name.toLowerCase().includes(query.toLowerCase()) ||
        project.description?.toLowerCase().includes(query.toLowerCase())
      )
      .map(project => ({
        id: project.id,
        title: project.name,
        subtitle: `Client: ${project.client.name}`,
        type: "project" as const,
        status: project.status,
        route: `/projects/${project.id}`
      }))
  ].slice(0, 8) : [];

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setSelectedIndex(prev => 
            prev < searchResults.length - 1 ? prev + 1 : prev
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setSelectedIndex(prev => prev > 0 ? prev - 1 : -1);
          break;
        case "Enter":
          e.preventDefault();
          if (selectedIndex >= 0 && searchResults[selectedIndex]) {
            handleSelectResult(searchResults[selectedIndex]);
          }
          break;
        case "Escape":
          e.preventDefault();
          handleClose();
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, selectedIndex, searchResults]);

  // Handle click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectResult = (result: SearchResult) => {
    setLocation(result.route);
    handleClose();
  };

  const handleClose = () => {
    setIsOpen(false);
    setQuery("");
    setSelectedIndex(-1);
    inputRef.current?.blur();
  };

  const handleFocus = () => {
    setIsOpen(true);
  };

  const handleInputChange = (value: string) => {
    setQuery(value);
    setSelectedIndex(-1);
    setIsOpen(true);
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "general_contractor":
        return "bg-blue-100 text-blue-800";
      case "property_manager":
        return "bg-green-100 text-green-800";
      case "end_user":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "lead":
        return "bg-yellow-100 text-yellow-800";
      case "proposal":
        return "bg-blue-100 text-blue-800";
      case "awarded":
        return "bg-green-100 text-green-800";
      case "complete":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          ref={inputRef}
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={handleFocus}
          className="pl-10 pr-10"
        />
        {query && (
          <Button
            variant="ghost"
            size="sm"
            className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
            onClick={handleClose}
          >
            <X className="h-3 w-3" />
          </Button>
        )}
      </div>

      {isOpen && (
        <Card className="absolute top-full left-0 right-0 mt-1 z-50 max-h-96 overflow-y-auto shadow-lg">
          <CardContent className="p-0">
            {query.length < 2 ? (
              <div className="p-4 text-sm text-gray-500 text-center">
                Type at least 2 characters to search
              </div>
            ) : searchResults.length === 0 ? (
              <div className="p-4 text-sm text-gray-500 text-center">
                No results found for "{query}"
              </div>
            ) : (
              <div className="py-2">
                {searchResults.map((result, index) => (
                  <div
                    key={`${result.type}-${result.id}`}
                    className={`px-4 py-3 cursor-pointer transition-colors ${
                      index === selectedIndex 
                        ? "bg-gray-100" 
                        : "hover:bg-gray-50"
                    }`}
                    onClick={() => handleSelectResult(result)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex-shrink-0">
                        {result.type === "client" ? (
                          <Building2 className="h-5 w-5 text-blue-600" />
                        ) : (
                          <FolderOpen className="h-5 w-5 text-green-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {result.title}
                          </p>
                          {result.category && (
                            <Badge variant="secondary" className={`text-xs ${getCategoryColor(result.category)}`}>
                              {result.category.replace("_", " ")}
                            </Badge>
                          )}
                          {result.status && (
                            <Badge variant="secondary" className={`text-xs ${getStatusColor(result.status)}`}>
                              {result.status}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 truncate">
                          {result.subtitle}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}