import { create } from 'zustand';
import { Project, Interface, ChangeRequest, User, Member, DebugRecord } from '../types';
import { mockProjects, mockChanges, mockUsers, currentUser } from '../data/mockData';

interface AppState {
  projects: Project[];
  currentProject: Project | null;
  currentInterface: Interface | null;
  changeRequests: ChangeRequest[];
  debugRecords: DebugRecord[];
  users: User[];
  currentUser: User;
  sidebarCollapsed: boolean;
  darkMode: boolean;

  setCurrentProject: (project: Project | null) => void;
  setCurrentInterface: (interfaceItem: Interface | null) => void;
  toggleSidebar: () => void;
  toggleDarkMode: () => void;

  addProject: (project: Project) => void;
  updateProject: (projectId: string, updates: Partial<Project>) => void;
  deleteProject: (projectId: string) => void;

  addModule: (projectId: string, module: any) => void;
  updateModule: (projectId: string, moduleId: string, updates: any) => void;
  deleteModule: (projectId: string, moduleId: string) => void;

  addInterface: (moduleId: string, interfaceItem: Interface) => void;
  updateInterface: (interfaceId: string, updates: Partial<Interface>) => void;
  deleteInterface: (interfaceId: string) => void;

  addChangeRequest: (change: ChangeRequest) => void;
  updateChangeRequest: (changeId: string, updates: Partial<ChangeRequest>) => void;
  addComment: (changeId: string, comment: any) => void;
  assignReviewer: (changeId: string, reviewerId: string, reviewerInfo: any) => void;

  addDebugRecord: (record: DebugRecord) => void;
  deleteDebugRecord: (recordId: string) => void;
  clearDebugRecords: (interfaceId: string) => void;

  addMember: (projectId: string, member: Member) => void;
  updateMember: (projectId: string, memberId: string, updates: Partial<Member>) => void;
  removeMember: (projectId: string, memberId: string) => void;
}

export const useStore = create<AppState>((set, get) => ({
  projects: JSON.parse(localStorage.getItem('projects') || 'null') || mockProjects,
  currentProject: null,
  currentInterface: null,
  changeRequests: JSON.parse(localStorage.getItem('changeRequests') || 'null') || mockChanges,
  debugRecords: JSON.parse(localStorage.getItem('debugRecords') || '[]'),
  users: mockUsers,
  currentUser: currentUser,
  sidebarCollapsed: false,
  darkMode: JSON.parse(localStorage.getItem('darkMode') || 'false'),

  setCurrentProject: (project) => set({ currentProject: project }),
  setCurrentInterface: (interfaceItem) => set({ currentInterface: interfaceItem }),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  toggleDarkMode: () => set((state) => {
    const newDarkMode = !state.darkMode;
    localStorage.setItem('darkMode', JSON.stringify(newDarkMode));
    return { darkMode: newDarkMode };
  }),

  addProject: (project) => set((state) => ({ projects: [...state.projects, project] })),
  updateProject: (projectId, updates) =>
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === projectId ? { ...p, ...updates } : p
      ),
    })),
  deleteProject: (projectId) =>
    set((state) => ({
      projects: state.projects.filter((p) => p.id !== projectId),
    })),

  addModule: (projectId, module) =>
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === projectId ? { ...p, modules: [...p.modules, module] } : p
      ),
    })),
  updateModule: (projectId, moduleId, updates) =>
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              modules: p.modules.map((m) =>
                m.id === moduleId ? { ...m, ...updates } : m
              ),
            }
          : p
      ),
    })),
  deleteModule: (projectId, moduleId) =>
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === projectId
          ? { ...p, modules: p.modules.filter((m) => m.id !== moduleId) }
          : p
      ),
    })),

  addInterface: (moduleId, interfaceItem) =>
    set((state) => ({
      projects: state.projects.map((p) => ({
        ...p,
        modules: p.modules.map((m) =>
          m.id === moduleId
            ? { ...m, interfaces: [...m.interfaces, interfaceItem] }
            : m
        ),
      })),
    })),
  updateInterface: (interfaceId, updates) =>
    set((state) => {
      const newProjects = state.projects.map((p) => ({
        ...p,
        modules: p.modules.map((m) => ({
          ...m,
          interfaces: m.interfaces.map((i) =>
            i.id === interfaceId ? { ...i, ...updates, updatedAt: new Date().toISOString() } : i
          ),
        })),
      }));
      localStorage.setItem('projects', JSON.stringify(newProjects));
      return { projects: newProjects };
    }),
  deleteInterface: (interfaceId) =>
    set((state) => ({
      projects: state.projects.map((p) => ({
        ...p,
        modules: p.modules.map((m) => ({
          ...m,
          interfaces: m.interfaces.filter((i) => i.id !== interfaceId),
        })),
      })),
    })),

  addChangeRequest: (change) =>
    set((state) => {
      const newChangeRequests = [...state.changeRequests, change];
      localStorage.setItem('changeRequests', JSON.stringify(newChangeRequests));
      return { changeRequests: newChangeRequests };
    }),
  updateChangeRequest: (changeId, updates) =>
    set((state) => {
      const newChangeRequests = state.changeRequests.map((c) =>
        c.id === changeId ? { ...c, ...updates } : c
      );
      localStorage.setItem('changeRequests', JSON.stringify(newChangeRequests));
      return { changeRequests: newChangeRequests };
    }),
  addComment: (changeId, comment) =>
    set((state) => {
      const newChangeRequests = state.changeRequests.map((c) =>
        c.id === changeId ? { ...c, comments: [...c.comments, comment] } : c
      );
      localStorage.setItem('changeRequests', JSON.stringify(newChangeRequests));
      return { changeRequests: newChangeRequests };
    }),
  assignReviewer: (changeId, reviewerId, reviewerInfo) =>
    set((state) => {
      const newChangeRequests = state.changeRequests.map((c) =>
        c.id === changeId
          ? {
              ...c,
              reviewer: reviewerId,
              reviewerInfo,
              lastActionAt: new Date().toISOString(),
              lastActionBy: reviewerId,
            }
          : c
      );
      localStorage.setItem('changeRequests', JSON.stringify(newChangeRequests));
      return { changeRequests: newChangeRequests };
    }),

  addDebugRecord: (record) =>
    set((state) => {
      const newRecords = [record, ...state.debugRecords];
      localStorage.setItem('debugRecords', JSON.stringify(newRecords));
      return { debugRecords: newRecords };
    }),
  deleteDebugRecord: (recordId) =>
    set((state) => {
      const newRecords = state.debugRecords.filter((r) => r.id !== recordId);
      localStorage.setItem('debugRecords', JSON.stringify(newRecords));
      return { debugRecords: newRecords };
    }),
  clearDebugRecords: (interfaceId) =>
    set((state) => {
      const newRecords = state.debugRecords.filter((r) => r.interfaceId !== interfaceId);
      localStorage.setItem('debugRecords', JSON.stringify(newRecords));
      return { debugRecords: newRecords };
    }),

  addMember: (projectId, member) =>
    set((state) => {
      const newProjects = state.projects.map((p) =>
        p.id === projectId ? { ...p, members: [...p.members, member] } : p
      );
      localStorage.setItem('projects', JSON.stringify(newProjects));
      return { projects: newProjects };
    }),
  updateMember: (projectId, memberId, updates) =>
    set((state) => {
      const newProjects = state.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              members: p.members.map((m) =>
                m.userId === memberId ? { ...m, ...updates } : m
              ),
            }
          : p
      );
      localStorage.setItem('projects', JSON.stringify(newProjects));
      return { projects: newProjects };
    }),
  removeMember: (projectId, memberId) =>
    set((state) => {
      const newProjects = state.projects.map((p) =>
        p.id === projectId
          ? { ...p, members: p.members.filter((m) => m.userId !== memberId) }
          : p
      );
      localStorage.setItem('projects', JSON.stringify(newProjects));
      return { projects: newProjects };
    }),
}));
