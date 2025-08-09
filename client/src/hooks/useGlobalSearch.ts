import { useState, useEffect, useCallback } from "react";

export function useGlobalSearch(onActionSelect?: (action: string) => void) {
  const [isOpen, setIsOpen] = useState(false);

  const openSearch = useCallback(() => setIsOpen(true), []);
  const closeSearch = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl+K or Cmd+K to open search
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(true);
        return;
      }

      // Don't handle shortcuts if user is typing in an input or textarea
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA' ||
        document.activeElement?.contentEditable === 'true' ||
        isOpen
      ) {
        return;
      }

      // Quick action shortcuts
      switch (e.key.toLowerCase()) {
        case 'n':
          e.preventDefault();
          onActionSelect?.('create-client');
          break;
        case 'p':
          e.preventDefault();
          onActionSelect?.('create-project');
          break;
        case 'c':
          e.preventDefault();
          onActionSelect?.('create-communication');
          break;
        case 't':
          e.preventDefault();
          onActionSelect?.('create-call');
          break;
        case '/':
        case 's':
          e.preventDefault();
          setIsOpen(true);
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onActionSelect]);

  return {
    isOpen,
    openSearch,
    closeSearch,
  };
}