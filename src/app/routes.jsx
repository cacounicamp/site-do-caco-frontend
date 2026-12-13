import { Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { MainLayout } from '@/app/layouts/MainLayout';
import { ProtectedRoute } from '@/app/components/ProtectedRoute';
import { UnderConstructionPage } from '@/app/pages/UnderConstructionPage';
import { NotFoundPage } from '@/app/pages/NotFoundPage';

// Pages públicas (carregadas eagerly)
import { HomePage } from '@/features/home/HomePage';
import { NewsListPage } from '@/features/news/NewsListPage';
import { NewsDetailPage } from '@/features/news/NewsDetailPage';
import { CalendarPage } from '@/features/calendar/CalendarPage';
import { EventPage } from '@/features/events/EventPage';
import { ExamBankPage } from '@/features/exams/ExamBankPage';
import { StickerAlbumPage } from '@/features/stickers/StickerAlbumPage';
import { StickerClaimPage } from '@/features/stickers/StickerClaimPage';
import { ProfilePage } from '@/features/profile/ProfilePage';
import { LoginPage } from '@/features/auth/LoginPage';
import { CallbackPage } from '@/features/auth/CallbackPage';
import { ProfileFormPage } from '@/features/profile-form/ProfileFormPage';

// Pages administrativas e de editor (code-split: só baixadas por quem acessa /admin ou /editor)
const AdminLayout = lazy(() => import('@/app/layouts/AdminLayout').then((m) => ({ default: m.AdminLayout })));
const AdminDashboard = lazy(() => import('@/features/admin/dashboard/AdminDashboard').then((m) => ({ default: m.AdminDashboard })));
const AdminNewsPage = lazy(() => import('@/features/admin/news/AdminNewsPage').then((m) => ({ default: m.AdminNewsPage })));
const AdminExamBankPage = lazy(() => import('@/features/admin/exams/AdminExamBankPage').then((m) => ({ default: m.AdminExamBankPage })));
const AdminWhatsAppGroupsPage = lazy(() => import('@/features/admin/whatsapp-groups/AdminWhatsAppGroupsPage').then((m) => ({ default: m.AdminWhatsAppGroupsPage })));
const AdminEventsPage = lazy(() => import('@/features/admin/event/AdminEventsPage').then((m) => ({ default: m.AdminEventsPage })));
const AdminLocationsPage = lazy(() => import('@/features/admin/location/AdminLocationsPage').then((m) => ({ default: m.AdminLocationsPage })));
const AdminStickersPage = lazy(() => import('@/features/admin/stickers/AdminStickersPage').then((m) => ({ default: m.AdminStickersPage })));
const SuperAdminPage = lazy(() => import('@/features/admin/super-admin/SuperAdminPage').then((m) => ({ default: m.SuperAdminPage })));
const EditorLayout = lazy(() => import('@/app/layouts/EditorLayout').then((m) => ({ default: m.EditorLayout })));
const EditorNewsPage = lazy(() => import('@/features/editor/news/EditorNewsPage').then((m) => ({ default: m.EditorNewsPage })));

function RouteLoadingFallback() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
    </div>
  );
}

export function AppRoutes() {
  return (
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
          path="/perfil"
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
            <Suspense fallback={<RouteLoadingFallback />}>
              <AdminLayout />
            </Suspense>
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="noticias" element={<AdminNewsPage />} />
        <Route path="eventos" element={<AdminEventsPage />} />
        <Route path="locais" element={<AdminLocationsPage />} />
        <Route path="provas" element={<AdminExamBankPage />} />
        <Route path="grupos-whatsapp" element={<AdminWhatsAppGroupsPage />} />
        <Route path="figurinhas" element={<AdminStickersPage />} />
        <Route path="super-admin" element={<SuperAdminPage />} />
      </Route>

      {/* Editor Routes */}
      <Route
        path="/editor"
        element={
          <ProtectedRoute requireEditor>
            <Suspense fallback={<RouteLoadingFallback />}>
              <EditorLayout />
            </Suspense>
          </ProtectedRoute>
        }
      >
        <Route index element={<EditorNewsPage />} />
      </Route>
    </Routes>
  );
}
