import { create } from 'zustand';
import { Project, Interface, ChangeRequest, User, Member } from '../types';
import { mockProjects, mockChanges, mockUsers, currentUser } from '../data/mockData';

interface AppState {
  projects: Project[];
  currentProject: Project | null;
  currentInterface: Interface | null;
  changeRequests: ChangeRequest[];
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

  addMember: (projectId: string, member: Member) => void;
  updateMember: (projectId: string, memberId: string, updates: Partial<Member>) => void;
  removeMember: (projectId: string, memberId: string) => void;
}

export const useStore = create<AppState>((set, get) => ({
  projects: mockProjects,
  currentProject: null,
  currentInterface: null,
  changeRequests: mockChanges,
  users: mockUsers,
  currentUser: currentUser,
  sidebarCollapsed: false,
  darkMode: false,

  setCurrentProject: (project) => set({ currentProject: project }),
  setCurrentInterface: (interfaceItem) => set({ currentInterface: interfaceItem }),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),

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
    set((state) => ({
      projects: state.projects.map((p) => ({
        ...p,
        modules: p.modules.map((m) => ({
          ...m,
          interfaces: m.interfaces.map((i) =>
            i.id === interfaceId ? { ...i, ...updates } : i
          ),
        })),
      })),
    })),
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
    set((state) => ({ changeRequests: [...state.changeRequests, change] })),
  updateChangeRequest: (changeId, updates) =>
    set((state) => ({
      changeRequests: state.changeRequests.map((c) =>
        c.id === changeId ? { ...c, ...updates } : c
      ),
    })),

  addMember: (projectId, member) =>
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === projectId ? { ...p, members: [...p.members, member] } : p
      ),
    })),
  updateMember: (projectId, memberId, updates) =>
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === projectId
          ? {
              ...p,
              members: p.members.map((m) =>
                m.userId === memberId ? { ...m, ...updates } : m
              ),
            }
          : p
      ),
    })),
  removeMember: (projectId, memberId) =>
    set((state) => ({
      projects: state.projects.map((p) =>
        p.id === projectId
          ? { ...p, members: p.members.filter((m) => m.userId !== memberId) }
          : p
      ),
    })),
}));
