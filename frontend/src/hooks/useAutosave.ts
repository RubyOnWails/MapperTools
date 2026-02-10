import { useEffect } from 'react';
import type { Project } from '../types/model';

export function useAutosave(project: Project) {
  useEffect(() => {
    const handle = setTimeout(() => {
      localStorage.setItem('warmap-project', JSON.stringify(project));
    }, 300);

    return () => clearTimeout(handle);
  }, [project]);
}

export function loadAutosave(): Project | null {
  const raw = localStorage.getItem('warmap-project');
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as Project;
  } catch {
    return null;
  }
}
