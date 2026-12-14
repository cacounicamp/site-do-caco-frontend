import { Routes, Route } from 'react-router-dom';
import { lazy, type ComponentType } from 'react';
import { MainLayout } from '@/app/layouts/MainLayout';
import { PageSuspense } from '@/app/components/PageSuspense';
import { ProtectedRoute } from '@/app/components/ProtectedRoute';
import { UnderConstructionPage } from '@/app/pages/UnderConstructionPage';
import { NotFoundPage } from '@/app/pages/NotFoundPage';

// Cada página é um chunk separado, baixado só quando a rota é acessada
const lazyNamed = <Name extends string>(load: () => Promise<Record<Name, ComponentType>>, name: Name) =>
  lazy(() => load().then((m) => ({ default: m[name] })));

// Públicas
const HomePage = lazyNamed(() => import('@/features/home/pages/HomePage'), 'HomePage');
const NewsListPage = lazyNamed(() => import('@/features/news/pages/NewsListPage'), 'NewsListPage');
const NewsDetailPage = lazyNamed(() => import('@/features/news/pages/NewsDetailPage'), 'NewsDetailPage');
const CalendarPage = lazyNamed(() => import('@/features/calendar/pages/CalendarPage'), 'CalendarPage');
const EventPage = lazyNamed(() => import('@/features/events/pages/EventPage'), 'EventPage');
const ExamBankPage = lazyNamed(() => import('@/features/exams/pages/ExamBankPage'), 'ExamBankPage');
const StickerAlbumPage = lazyNamed(() => import('@/features/stickers/pages/StickerAlbumPage'), 'StickerAlbumPage');
const StickerClaimPage = lazyNamed(() => import('@/features/stickers/pages/StickerClaimPage'), 'StickerClaimPage');
const ProfilePage = lazyNamed(() => import('@/features/profile/pages/ProfilePage'), 'ProfilePage');
const LoginPage = lazyNamed(() => import('@/features/auth/pages/LoginPage'), 'LoginPage');
const CallbackPage = lazyNamed(() => import('@/features/auth/pages/CallbackPage'), 'CallbackPage');
const ProfileFormPage = lazyNamed(() => import('@/features/profile/pages/ProfileFormPage'), 'ProfileFormPage');

// Admin e editor
const AdminLayout = lazyNamed(() => import('@/app/layouts/AdminLayout'), 'AdminLayout');
const AdminDashboardPage = lazyNamed(() => import('@/app/pages/AdminDashboardPage'), 'AdminDashboardPage');
const AdminNewsPage = lazyNamed(() => import('@/features/news/pages/AdminNewsPage'), 'AdminNewsPage');
const AdminExamBankPage = lazyNamed(() => import('@/features/exams/pages/AdminExamBankPage'), 'AdminExamBankPage');
const AdminWhatsAppGroupsPage = lazyNamed(
  () => import('@/features/whatsapp-groups/pages/AdminWhatsAppGroupsPage'),
  'AdminWhatsAppGroupsPage',
);
const AdminEventsPage = lazyNamed(() => import('@/features/events/pages/AdminEventsPage'), 'AdminEventsPage');
const AdminLocationsPage = lazyNamed(() => import('@/features/events/pages/AdminLocationsPage'), 'AdminLocationsPage');
const AdminStickersPage = lazyNamed(() => import('@/features/stickers/pages/AdminStickersPage'), 'AdminStickersPage');
const SuperAdminPage = lazyNamed(() => import('@/features/users/pages/SuperAdminPage'), 'SuperAdminPage');
const EditorLayout = lazyNamed(() => import('@/app/layouts/EditorLayout'), 'EditorLayout');
const EditorNewsPage = lazyNamed(() => import('@/features/news/pages/EditorNewsPage'), 'EditorNewsPage');

export function AppRoutes() {
  return (
    <PageSuspense>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/noticias" element={<NewsListPage />} />
          <Route path="/noticias/:slug" element={<NewsDetailPage />} />
          <Route path="/calendario" element={<CalendarPage />} />
          <Route path="/eventos/:slug" element={<EventPage />} />
          <Route path="/provas" element={<ExamBankPage />} />
          <Route path="/loja" element={<UnderConstructionPage />} />
          <Route path="/loja/produto/:slug" element={<UnderConstructionPage />} />
          <Route path="/gaveta" element={<UnderConstructionPage />} />
          <Route path="/espaco-de-fala" element={<UnderConstructionPage />} />
          <Route path="/carrinho" element={<UnderConstructionPage />} />
          <Route path="/figurinhas/resgatar" element={<StickerClaimPage />} />
          <Route path="/figurinhas/resgatar/:code" element={<StickerClaimPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/auth/callback" element={<CallbackPage />} />

          {/* Protected Routes */}
          <Route
            path="/perfil/*"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/album"
            element={
              <ProtectedRoute>
                <StickerAlbumPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Formulário de perfil — fora do MainLayout para tela dedicada */}
        <Route path="/formulario-perfil" element={<ProfileFormPage />} />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute requireAdmin>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          {/* Os endereços terminados em /* têm formulários próprios (veja useEditRoute) */}
          <Route index element={<AdminDashboardPage />} />
          <Route path="banners/*" element={<AdminDashboardPage />} />
          <Route path="avisos/*" element={<AdminDashboardPage />} />
          <Route path="noticias/*" element={<AdminNewsPage />} />
          <Route path="eventos/*" element={<AdminEventsPage />} />
          <Route path="locais/*" element={<AdminLocationsPage />} />
          <Route path="provas/*" element={<AdminExamBankPage />} />
          <Route path="grupos-whatsapp/*" element={<AdminWhatsAppGroupsPage />} />
          <Route path="figurinhas/*" element={<AdminStickersPage />} />
          <Route
            path="super-admin"
            element={
              <ProtectedRoute requireSuperAdmin>
                <SuperAdminPage />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Editor Routes */}
        <Route
          path="/editor"
          element={
            <ProtectedRoute requireEditor>
              <EditorLayout />
            </ProtectedRoute>
          }
        >
          {/* As duas: a segunda sozinha não vale para o endereço exato /editor */}
          <Route index element={<EditorNewsPage />} />
          <Route path="*" element={<EditorNewsPage />} />
        </Route>
      </Routes>
    </PageSuspense>
  );
}
