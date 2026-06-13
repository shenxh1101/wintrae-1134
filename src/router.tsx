import { createBrowserRouter } from 'react-router-dom';
import { Layout } from './components/Layout/Layout';
import { Dashboard } from './pages/Dashboard';
import { ProjectList } from './pages/ProjectList';
import { ProjectDetail } from './pages/ProjectDetail';
import { InterfaceList } from './pages/InterfaceList';
import { InterfaceEditor } from './pages/InterfaceEditor';
import { DebugPanel } from './pages/DebugPanel';
import { ChangeReview } from './pages/ChangeReview';
import { MemberManagement } from './pages/MemberManagement';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Dashboard />,
      },
      {
        path: 'projects',
        element: <ProjectList />,
      },
      {
        path: 'projects/:projectId',
        element: <ProjectDetail />,
      },
      {
        path: 'projects/:projectId/interfaces',
        element: <InterfaceList />,
      },
      {
        path: 'projects/:projectId/interfaces/:interfaceId',
        element: <InterfaceEditor />,
      },
      {
        path: 'projects/:projectId/interfaces/:interfaceId/debug',
        element: <DebugPanel />,
      },
      {
        path: 'projects/:projectId/changes',
        element: <ChangeReview />,
      },
      {
        path: 'projects/:projectId/members',
        element: <MemberManagement />,
      },
      {
        path: 'interfaces',
        element: <InterfaceList />,
      },
      {
        path: 'debug',
        element: <DebugPanel />,
      },
      {
        path: 'changes',
        element: <ChangeReview />,
      },
      {
        path: 'members',
        element: <MemberManagement />,
      },
    ],
  },
]);
