import { useState } from 'react';
import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AppProviders } from '@/app/providers';
import { AppRoutes } from '@/app/routes';
import { FormRequiredRedirect } from '@/app/components/FormRequiredRedirect';
import { ScrollToTop } from '@/app/components/ScrollToTop';
import { SessionExpiryWarning } from '@/app/components/SessionExpiryWarning';
import { UnsavedChangesProvider } from '@/shared/components/UnsavedChangesProvider';
import { Toaster } from '@/shared/ui/use-toast.jsx';

function Shell() {
  return (
    <UnsavedChangesProvider>
      <ScrollToTop />
      <FormRequiredRedirect />
      <SessionExpiryWarning />
      <AppRoutes />
      <Toaster />
    </UnsavedChangesProvider>
  );
}

// Uma rota só: as de verdade ficam em routes.jsx. O data router é o que permite
// segurar a navegação quando há mudanças não salvas.
const createRouter = () => createBrowserRouter([{ path: '*', element: <Shell /> }]);

function App() {
  const [router] = useState(createRouter);

  return (
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  );
}

export default App;
