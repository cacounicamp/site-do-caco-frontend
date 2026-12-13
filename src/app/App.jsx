import { BrowserRouter } from 'react-router-dom';
import { AppProviders } from '@/app/providers';
import { AppRoutes } from '@/app/routes';
import { FormRequiredRedirect } from '@/app/components/FormRequiredRedirect';
import { ScrollToTop } from '@/app/components/ScrollToTop';
import { SessionExpiryWarning } from '@/app/components/SessionExpiryWarning';
import { Toaster } from '@/components/ui/use-toast.jsx';

function App() {
  return (
    <AppProviders>
      <BrowserRouter>
        <ScrollToTop />
        <FormRequiredRedirect />
        <SessionExpiryWarning />
        <AppRoutes />
        <Toaster />
      </BrowserRouter>
    </AppProviders>
  );
}

export default App;
